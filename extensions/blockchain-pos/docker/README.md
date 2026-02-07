# Docker配置文件说明

此目录包含OpenClaw区块链POS节点的Docker容器化配置。

## 文件清单

| 文件 | 说明 |
|------|------|
| `Dockerfile.geth` | Geth区块链节点Docker镜像 |
| `docker-compose.yml` | 容器编排配置 |
| `genesis-pos.json` | 创世块配置(Clique POA) |
| `init-geth.sh` | Geth初始化脚本 |
| `start-geth.sh` | Geth启动脚本 |
| `init-db.sql` | PostgreSQL数据库初始化脚本 |
| `.env.example` | 环境变量示例 |

## 快速启动

### 1. 复制环境变量文件

```bash
cp .env.example .env
```

编辑 `.env` 文件,修改必要的配置(如数据库密码)。

### 2. 构建并启动容器

```bash
# 构建镜像
docker compose build

# 启动所有服务
docker compose up -d

# 查看日志
docker compose logs -f
```

### 3. 验证节点状态

```bash
# 检查容器状态
docker compose ps

# 测试RPC连接
curl -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
  http://localhost:18545
```

## 服务说明

### blockchain-node (Geth节点)

- **端口**:
  - `18545`: HTTP RPC
  - `18546`: WebSocket
  - `30303`: P2P (TCP/UDP)
- **数据卷**: `blockchain-data` (持久化区块链数据)
- **健康检查**: 每30秒通过RPC查询区块高度

### blockchain-db (PostgreSQL)

- **端口**: 仅内部访问(通过docker网络)
- **数据库**: `openclaw_blockchain`
- **用户**: `openclaw`
- **数据卷**: `db-data` (持久化数据库)

### pgadmin (可选)

仅在debug模式下启动:

```bash
docker compose --profile debug up -d
```

访问 `http://localhost:15432` 进行数据库管理。

## 创世块配置

`genesis-pos.json` 配置了:
- **链ID**: 18789
- **共识**: Clique POA (5秒出块)
- **预分配账户**:
  - `0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0`: 1000 ETH
  - `0x1234567890123456789012345678901234567890`: 500 ETH

## 数据库Schema

`init-db.sql` 创建了以下表:

1. **staking_records** - 质押记录
2. **reward_claims** - 奖励领取记录
3. **node_status** - 节点状态快照

以及两个视图:
- `active_stakes_summary` - 活跃质押汇总
- `rewards_summary` - 奖励统计

## 常用命令

### 查看日志

```bash
# 所有服务
docker compose logs -f

# 仅区块链节点
docker compose logs -f blockchain-node

# 仅数据库
docker compose logs -f blockchain-db
```

### 重启服务

```bash
# 重启所有服务
docker compose restart

# 仅重启区块链节点
docker compose restart blockchain-node
```

### 停止和清理

```bash
# 停止所有服务
docker compose down

# 停止并删除数据卷(⚠️ 会删除所有数据!)
docker compose down -v
```

### 进入容器

```bash
# 进入区块链节点容器
docker compose exec blockchain-node bash

# 进入数据库容器
docker compose exec blockchain-db psql -U openclaw -d openclaw_blockchain
```

### 数据备份

```bash
# 备份区块链数据
docker run --rm -v openclaw-blockchain-data:/data -v $(pwd):/backup \
  alpine tar czf /backup/blockchain-data-backup.tar.gz -C /data .

# 备份数据库
docker compose exec blockchain-db pg_dump -U openclaw openclaw_blockchain > backup.sql
```

## 网络架构

```
┌─────────────────────────────────────────┐
│   Host Machine (Docker)                 │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │  openclaw-blockchain-network    │   │
│  │  (172.25.0.0/16)                │   │
│  │                                 │   │
│  │  ┌──────────────────────────┐   │   │
│  │  │  blockchain-node         │   │   │
│  │  │  - RPC: 0.0.0.0:8545     │   │   │
│  │  │  - WS:  0.0.0.0:8546     │   │   │
│  │  └──────────────────────────┘   │   │
│  │                                 │   │
│  │  ┌──────────────────────────┐   │   │
│  │  │  blockchain-db           │   │   │
│  │  │  - Port: 5432            │   │   │
│  │  └──────────────────────────┘   │   │
│  └─────────────────────────────────┘   │
│                                         │
│  外部访问:                               │
│  - localhost:18545 → RPC                │
│  - localhost:18546 → WebSocket          │
│  - localhost:30303 → P2P                │
└─────────────────────────────────────────┘
```

## 故障排查

### 容器无法启动

1. 检查端口是否被占用:
   ```bash
   netstat -tulpn | grep -E '18545|18546|30303|5432'
   ```

2. 查看容器日志:
   ```bash
   docker compose logs blockchain-node
   ```

### RPC连接失败

1. 确认容器运行状态:
   ```bash
   docker compose ps
   ```

2. 测试内部RPC:
   ```bash
   docker compose exec blockchain-node curl -X POST \
     -H "Content-Type: application/json" \
     --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
     http://localhost:8545
   ```

### 健康检查失败

等待60秒启动时间后,如果健康检查仍然失败:

```bash
# 检查Geth进程
docker compose exec blockchain-node ps aux | grep geth

# 手动测试健康检查命令
docker compose exec blockchain-node sh -c \
  'curl -f -X POST -H "Content-Type: application/json" \
   --data "{\"jsonrpc\":\"2.0\",\"method\":\"eth_blockNumber\",\"params\":[],\"id\":1}" \
   http://localhost:8545'
```

### 数据库连接问题

```bash
# 测试数据库连接
docker compose exec blockchain-db psql -U openclaw -d openclaw_blockchain -c "SELECT version();"

# 查看数据库日志
docker compose logs blockchain-db
```

## 性能调优

### Geth节点

在 `start-geth.sh` 中调整以下参数:

- `--miner.threads`: 挖矿线程数(默认1)
- `--cache`: 缓存大小(MB,默认1024)
- `--maxpeers`: 最大连接数(默认50)
- `--gcmode`: 垃圾回收模式(full/archive)

### PostgreSQL

在 `docker-compose.yml` 中添加:

```yaml
blockchain-db:
  command:
    - "postgres"
    - "-c"
    - "shared_buffers=256MB"
    - "-c"
    - "max_connections=100"
```

## 安全建议

1. **修改默认密码**: 生产环境必须修改 `.env` 中的所有密码
2. **防火墙规则**: 仅开放必要端口
3. **网络隔离**: 使用内部网络,不要暴露数据库端口到公网
4. **定期备份**: 备份区块链数据和数据库
5. **监控日志**: 定期检查容器日志

## 下一步

完成Docker容器配置后,进入**阶段3:容器管理服务**,实现TypeScript代码控制容器生命周期。
