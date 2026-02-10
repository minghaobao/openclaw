# Blockchain POS 安装与维护

本文档指导如何安装、配置和维护 `extensions/blockchain-pos` 插件及其 Ethermint POS 网络。重点区分以下节点角色：
- **创世节点（Seed）**: 负责种子发现与 genesis 初始化
- **主要验证者节点（Validator）**: 参与共识、生成区块
- **哨兵节点（Sentry）**: 面向外部的守护节点，保护验证者
- **普通节点**: 只做轻量查询或作为辅助 RPC

## 安装步骤
1. 将插件安装到 OpenClaw: `openclaw plugins install extensions/blockchain-pos`
2. 安装依赖（仓库根目录）: `pnpm install`
3. 设置环境变量
   ```bash
   export BLOCKCHAIN_PRIVATE_KEY="0x..."
   export OPENCLAW_WALLET_MASTER_KEY="master-key"
   export DB_PASSWORD="changeme"
   ```
4. 初始化 POS 网络（在 `extensions/blockchain-pos/pos/`）：
   ```bash
   cd extensions/blockchain-pos
   POS_NODE_ROLE=seed POS_NODE_NAME=seed-0 POS_CHAIN_ID=openclaw-pos-1 ./pos/scripts/init-pos.sh
   ./pos/scripts/generate-genesis.sh
   ```
5. 启动全部节点（如下示例为 seed/2 validators/2 sentries）:
   ```bash
   POS_CHAIN_ID=openclaw-pos-1 docker compose -f extensions/blockchain-pos/pos/docker-compose.pos.yml up -d
   ```

## 节点配置
### 创世节点（Seed）
- 环境变量: `POS_NODE_ROLE=seed`，`POS_NODE_NAME=seed-0`
- 负责 `seeds` 字段与 `seed_mode`，可通过 `POS_SEEDS`/`POS_PERSISTENT_PEERS` 注入
- 配置文件: `pos/config/config.toml` 中 `seed_mode = true`、`seeds/persistent_peers`
- 启动脚本: `pos/scripts/start-pos.sh`

### 验证者节点（Validator）
- `POS_NODE_ROLE=validator`，需先创建密钥并生成 gentx（用 `generate-genesis.sh` 或 `create-validator-tx.sh`）
- 在 `docker-compose.pos.yml` 中映射公共 RPC/REST/GRPC 端口
- `pos/scripts/create-validator.sh` 仅用于本地演示; 真实部署需提交 gentx 后 `collect-gentx`

### 哨兵节点（Sentry）
- `POS_NODE_ROLE=sentry`，不参与出块，仅暴露 RPC/GRPC/TCP
- 可通过 `POS_PERSISTENT_PEERS` 将验证者加入 `persistent_peers`
- 与验证者在不同网络或防火墙段，增强安全

### 普通节点
- 可以在 `docker-compose.pos.yml` 中多加轻量节点，角色 `validator`/`sentry` 或 `rest` 只提供 API
- 可通过 `POS_RPC_URL` 调用 `pos/monitor/*.sh` 获取状态

## 维护操作
- 查看网络状态: `openclaw blockchain pos status` 或 `GET /api/blockchain/pos/status`
- 查询拓扑/验证者: `openclaw blockchain pos validators`，`/api/blockchain/pos/topology`
- 监控同步: `bash pos/monitor/check-sync.sh`
- 更新 seeds/peers: 重新运行 `add-seeds.sh`/`add-persistent-peers.sh`，重启节点
- 停止网络: `openclaw blockchain pos stop` 或 `docker compose -f ... down`

## 使用提示
- CLI `blockchain wallet`、`blockchain explorer`、`blockchain assistant` 与 POS 命令一致调用
- Web UI `/blockchain/wallet` `/blockchain/explorer` `/blockchain` 提供可视化
- 文档与配置同步参考 `extensions/blockchain-pos/README.md` 与 `DESIGN-POS.md`
