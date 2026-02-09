# POS迁移与多节点网络设计 (Cosmos SDK + Ethermint)

## 目标
- 使用 Ethermint 取代 Clique POA，迁移到 Cosmos SDK + CometBFT
- 最少 5 节点：1 引导节点、2 验证者、2 哨兵
- 提供 CLI/Gateway 管理与状态查询

## 架构概览
- 共识引擎：CometBFT
- 执行层：Ethermint (EVM兼容)
- 角色：
  - Seed(引导)：仅做发现/引导
  - Validator(验证者)：共识参与
  - Sentry(哨兵)：公开入口，保护验证者

## 拓扑
- seed-0
- validator-0
- validator-1
- sentry-0
- sentry-1

## 配置
- `pos.chainId`：链ID
- `pos.networkId`：网络标识
- `pos.role`：节点角色
- `pos.seeds`/`pos.persistentPeers`：网络发现
- `pos.dataDir`：数据目录
- `pos.ports`：P2P/RPC/GRPC/REST

## 关键流程
1. 初始化链与创世文件
2. 为验证者生成密钥
3. 配置种子与持久节点
4. 启动多节点网络

## CLI
- `openclaw blockchain pos init`
- `openclaw blockchain pos start`
- `openclaw blockchain pos stop`
- `openclaw blockchain pos status`
- `openclaw blockchain pos validators`

## Gateway API
- `GET /api/blockchain/pos/status`
- `GET /api/blockchain/pos/topology`
- `GET /api/blockchain/pos/validators`

## 安全与权限
- POS 管理操作需 `wallet.write`
- 查询类操作需 `chain.read`/`explorer.read`
- 审计日志记录所有操作

## 交付范围
- 初版脚本与 Docker 编排
- TS 管理器 + CLI/HTTP 接入
- 基础测试与文档同步
