# @openclaw/blockchain-pos

OpenClaw区块链节点扩展 - 提供EVM兼容的POS区块链节点,支持质押和挖矿收益管理。

## 🚧 开发状态

**当前版本**: 0.1.0 (开发中)

- ✅ **阶段1**: 基础插件框架搭建 (已完成)
- ✅ **阶段2**: Docker容器化区块链节点 (已完成)
- ✅ **阶段3**: 容器管理服务 (已完成)
- ✅ **阶段4**: RPC客户端与质押管理 (已完成)
- ✅ **阶段5**: CLI命令集成 (已完成)
- ✅ **阶段6**: Gateway HTTP端点 (已完成)
- ✅ **阶段7**: Web UI集成 (已完成)
- ✅ **阶段8**: 测试与文档 (已完成)

## 功能特性

- 🔗 **EVM兼容**: 支持以太坊智能合约执行
- 🐳 **Docker部署**: 容器化运行,易于管理
- 💰 **质押管理**: 支持代币质押和奖励领取
- 📊 **实时监控**: CLI和Web UI双界面
- 🔐 **安全**: 私钥环境变量管理,Token认证

## 安装

```bash
# 开发环境(本地安装)
openclaw plugins install extensions/blockchain-pos

# 生产环境(npm安装,待发布)
# openclaw plugins install @openclaw/blockchain-pos
```

## 配置

在 `~/.openclaw/config.json` 中添加配置:

```json
{
  "blockchain": {
    "enabled": true,
    "rpcUrl": "http://localhost:18545",
    "chainId": 18789,
    "wallet": {
      "privateKey": "${BLOCKCHAIN_PRIVATE_KEY}",
      "address": "0x..."
    },
    "wallets": {
      "masterKey": "${OPENCLAW_WALLET_MASTER_KEY}",
      "defaultActorRole": "viewer"
    },
    "pos": {
      "chainId": "openclaw-pos-1",
      "networkId": "openclaw-pos",
      "role": "validator",
      "composeFile": "docker-compose.pos.yml",
      "minValidators": 2,
      "ports": {
        "p2p": 26656,
        "rpc": 26657,
        "rest": 1317,
        "grpc": 9090
      }
    },
    "staking": {
      "contractAddress": "0x...",
      "minStakeAmount": "1"
    },
    "docker": {
      "image": "openclaw-blockchain:latest",
      "composeFile": "docker-compose.yml",
      "dataVolume": "blockchain-data"
    },
    "database": {
      "host": "localhost",
      "port": 5432,
      "database": "openclaw_blockchain",
      "user": "openclaw",
      "password": "${DB_PASSWORD}"
    }
  }
}
```

设置环境变量:

```bash
# 钱包私钥(必需)
export BLOCKCHAIN_PRIVATE_KEY="0x..."

# 钱包主密钥(必需,用于加密私钥)
export OPENCLAW_WALLET_MASTER_KEY="changeme"

# 数据库密码(可选,使用默认值)
export DB_PASSWORD="changeme"
```

## 使用

### CLI命令

```bash
# 节点管理
openclaw blockchain start          # 启动节点
openclaw blockchain stop           # 停止节点
openclaw blockchain restart        # 重启节点
openclaw blockchain status         # 查看状态

# 质押管理
openclaw blockchain stake deposit 10.0    # 质押10 ETH
openclaw blockchain stake withdraw 5.0    # 取回5 ETH
openclaw blockchain stake balance         # 查询余额
openclaw blockchain stake claim           # 领取奖励
openclaw blockchain stake history         # 历史记录

# 配置查看
openclaw blockchain config         # 查看配置
openclaw blockchain config --json  # JSON格式输出

# POS网络
openclaw blockchain pos init
openclaw blockchain pos start
openclaw blockchain pos stop
openclaw blockchain pos status
openclaw blockchain pos validators

# 钱包管理
openclaw blockchain wallet list
openclaw blockchain wallet import --name main --private-key 0x...
openclaw blockchain wallet set-default <accountId>
openclaw blockchain wallet audit --limit 20

# 区块链浏览器
openclaw blockchain explorer block 123
openclaw blockchain explorer tx 0x...
openclaw blockchain explorer address 0x...

# 对话接口
openclaw blockchain assistant "查询区块 123"
```

### HTTP API

需要在请求头中携带 `X-Gateway-Token`:

```bash
# 查询节点状态
curl -H "X-Gateway-Token: YOUR_TOKEN" \
  http://localhost:18789/api/blockchain/status

# 查询质押信息
curl -H "X-Gateway-Token: YOUR_TOKEN" \
  http://localhost:18789/api/blockchain/stake

# 执行质押
curl -X POST \
  -H "X-Gateway-Token: YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"amount": "10.0"}' \
  http://localhost:18789/api/blockchain/stake

# 领取奖励
curl -X POST \
  -H "X-Gateway-Token: YOUR_TOKEN" \
  http://localhost:18789/api/blockchain/rewards/claim

# 查询历史记录
curl -H "X-Gateway-Token: YOUR_TOKEN" \
  "http://localhost:18789/api/blockchain/history?limit=20"

# 钱包账户列表
curl -H "X-Gateway-Token: YOUR_TOKEN" \
  http://localhost:18789/api/blockchain/wallet/accounts

# 导入钱包
curl -X POST \
  -H "X-Gateway-Token: YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "main", "privateKey": "0x..."}' \
  http://localhost:18789/api/blockchain/wallet/import

# 设置默认钱包
curl -X POST \
  -H "X-Gateway-Token: YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"accountId": "uuid"}' \
  http://localhost:18789/api/blockchain/wallet/default

# 区块链浏览器查询
curl http://localhost:18789/api/blockchain/explorer/block?number=1
curl http://localhost:18789/api/blockchain/explorer/tx?hash=0x...
curl http://localhost:18789/api/blockchain/explorer/address?address=0x...

# 对话接口
curl -X POST \
  -H "X-Gateway-Token: YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"text": "查询区块 1"}' \
  http://localhost:18789/api/blockchain/assistant

# POS网络状态
curl -H "X-Gateway-Token: YOUR_TOKEN" \
  http://localhost:18789/api/blockchain/pos/status

# POS拓扑与验证者
curl -H "X-Gateway-Token: YOUR_TOKEN" \
  http://localhost:18789/api/blockchain/pos/topology
curl -H "X-Gateway-Token: YOUR_TOKEN" \
  http://localhost:18789/api/blockchain/pos/validators

# POS监控脚本
POS_RPC_URL="http://localhost:26657" \
  bash extensions/blockchain-pos/pos/monitor/check-status.sh
POS_RPC_URL="http://localhost:26657" \
  bash extensions/blockchain-pos/pos/monitor/check-sync.sh
```

### Web界面

访问 `http://localhost:18789/blockchain` 查看节点仪表板。  
访问 `http://localhost:18789/blockchain/wallet` 管理钱包。  
访问 `http://localhost:18789/blockchain/explorer` 查询区块链数据。

## 技术栈

- **区块链引擎**: Geth 1.14.11 (Clique POA) / Polygon Edge
- **智能合约**: Solidity + OpenZeppelin
- **RPC协议**: JSON-RPC 2.0
- **钱包库**: Ethers.js v6
- **容器编排**: Docker + Docker Compose
- **数据存储**: PostgreSQL 16
- **开发语言**: TypeScript

## 开发

```bash
# 安装依赖
pnpm install

# 构建
pnpm build

# 测试
pnpm test

# 代码检查
pnpm lint
```

## 架构

```
extensions/blockchain-pos/
├── index.ts                   # 插件入口
├── package.json               # 依赖配置
├── src/
│   ├── cli/                   # CLI命令
│   │   └── commands.ts
│   ├── gateway/               # HTTP端点
│   │   └── routes.ts
│   ├── docker/                # 容器管理
│   │   └── manager.ts
│   ├── rpc/                   # RPC客户端
│   │   └── client.ts
│   ├── staking/               # 质押管理
│   │   └── contract.ts
│   ├── types.ts               # 类型定义
│   └── config-schema.ts       # 配置Schema
├── docker/                    # Docker配置
│   ├── Dockerfile.geth
│   ├── docker-compose.yml
│   ├── genesis-pos.json
│   └── init-db.sql
└── test/                      # 测试文件
    └── *.test.ts
```

## 设计文档

- [DESIGN.md](./DESIGN.md)
- [DESIGN-POS.md](./DESIGN-POS.md)

## POS说明

- [pos/README.md](./pos/README.md)
- [docs/blockchain-pos/install-maintain.md](../docs/blockchain-pos/install-maintain.md)

## 安全注意事项

⚠️ **重要提示**:

1. **私钥管理**: 私钥必须通过环境变量加载,绝不提交到代码仓库
2. **主密钥**: 使用 `OPENCLAW_WALLET_MASTER_KEY` 加密私钥
3. **访问控制**: HTTP端点强制要求Gateway Token认证
4. **网络隔离**: 默认配置仅监听本地,生产环境需配置防火墙
5. **定期备份**: 备份钱包和数据库数据
6. **容器安全**: Docker容器以非root用户运行

## 故障排查

### 插件未加载

```bash
# 检查插件列表
openclaw plugins list

# 查看日志
tail -f ~/.openclaw/logs/gateway.log | grep blockchain
```

### 容器无法启动

```bash
# 查看容器日志
docker logs openclaw-blockchain-node

# 检查容器状态
docker ps -a | grep blockchain
```

### RPC连接失败

```bash
# 检查端口映射
docker ps | grep blockchain

# 测试RPC连接
curl -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
  http://localhost:18545
```

### 质押交易失败

```bash
# 检查钱包余额
openclaw blockchain status

# 查看详细错误
openclaw blockchain stake deposit 1.0 --verbose
```

## 路线图

- [x] 阶段1: 基础框架
- [x] 阶段2: Docker容器
- [x] 阶段3: 容器管理
- [x] 阶段4: RPC与质押
- [x] 阶段5: CLI完善
- [x] 阶段6: HTTP API
- [x] 阶段7: Web UI
- [x] 阶段8: 测试文档
- [ ] 阶段9: 完整POS迁移
- [ ] 阶段10: 多节点网络支持

## 贡献

欢迎提交Issue和Pull Request!

## 许可证

MIT

## 联系方式

- GitHub: https://github.com/openclaw/openclaw
- 文档: https://docs.openclaw.ai/
