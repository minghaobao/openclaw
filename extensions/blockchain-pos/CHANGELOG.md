# Changelog

All notable changes to the blockchain-pos extension will be documented in this file.

## [0.1.0] - 2026-02-07

### 阶段1完成 - 基础插件框架搭建

#### Added
- ✅ 创建扩展目录结构 (src/cli, src/gateway, src/docker, src/rpc, src/staking)
- ✅ 实现插件入口文件 (index.ts)
- ✅ 定义完整的TypeScript类型系统 (types.ts)
- ✅ 实现Zod配置Schema验证 (config-schema.ts)
- ✅ 注册CLI命令框架 (src/cli/commands.ts)
  - blockchain start/stop/restart/status
  - blockchain stake deposit/withdraw/balance/claim/history
  - blockchain config
- ✅ 注册Gateway HTTP路由框架 (src/gateway/routes.ts)
  - GET /api/blockchain/status
  - GET /api/blockchain/stake
  - POST /api/blockchain/stake
  - POST /api/blockchain/rewards/claim
  - GET /api/blockchain/history
- ✅ 编写单元测试 (test/config-schema.test.ts)
- ✅ 创建完整的README文档
- ✅ 添加TypeScript配置 (tsconfig.json)
- ✅ 添加.gitignore

#### Features
- 配置验证系统支持默认值和可选字段
- CLI命令提供JSON输出选项
- HTTP端点返回开发状态占位符
- 所有命令包含友好的emoji图标和错误处理

#### Testing
- 5个配置Schema单元测试全部通过
- 测试覆盖默认值、完整配置、无效配置、可选字段

#### Notes
- 所有功能均为框架代码,实际实现将在后续阶段完成
- CLI命令和HTTP端点返回"功能开发中"占位符
- 插件可通过 `openclaw plugins install extensions/blockchain-pos` 安装

## [0.2.0] - 2026-02-07

### 阶段2完成 - Docker容器化区块链节点

#### Added
- ✅ 创建Geth Docker镜像配置 (docker/Dockerfile.geth)
- ✅ 配置创世块 (docker/genesis-pos.json)
  - Chain ID: 18789
  - 共识: Clique POA (5秒出块)
  - 预分配2个测试账户(1000 ETH + 500 ETH)
- ✅ 编写Docker Compose编排配置 (docker/docker-compose.yml)
  - blockchain-node服务 (Geth)
  - blockchain-db服务 (PostgreSQL 16)
  - pgadmin服务 (可选,用于debug)
- ✅ 创建Geth初始化脚本 (docker/init-geth.sh)
- ✅ 创建Geth启动脚本 (docker/start-geth.sh)
- ✅ 创建PostgreSQL初始化脚本 (docker/init-db.sql)
  - 表: staking_records, reward_claims, node_status
  - 视图: active_stakes_summary, rewards_summary
  - 触发器: auto-update timestamp
- ✅ 环境变量配置 (docker/.env.example)
- ✅ 配置验证脚本 (docker/verify-config.sh)
- ✅ Docker配置文档 (docker/README.md)
- ✅ Docker配置单元测试 (test/docker-config.test.ts)

#### Features
- 完整的EVM兼容节点配置(Geth 1.14.11)
- 健康检查机制(HTTP RPC + PostgreSQL)
- 数据持久化(命名卷 + 绑定挂载)
- 端口映射(18545/RPC, 18546/WS, 30303/P2P)
- 网络隔离(bridge网络 172.25.0.0/16)
- 日志轮转(10MB × 3个文件)

#### Testing
- 9个Docker配置测试全部通过
- 配置文件格式验证(JSON + YAML)
- 创世块结构验证
- 数据库Schema验证

#### Documentation
- 完整的Docker使用指南
- 快速启动步骤
- 故障排查指南
- 性能调优建议
- 安全最佳实践

### 下一步 (阶段3)
- [ ] 实现BlockchainDockerManager类
- [ ] 容器启动/停止/重启功能
- [ ] 容器状态查询
- [ ] 日志收集功能
- [ ] 单元测试覆盖率≥80%

---

## [0.3.0] - 2026-02-09

### 阶段3-8完成 - 钱包/浏览器/对话接口

#### Added
- ✅ Docker管理实现 (src/docker/manager.ts, src/docker/types.ts)
- ✅ RPC客户端 (src/rpc/client.ts)
- ✅ 钱包模块与权限/审计 (src/wallet/*, src/audit/logger.ts)
- ✅ 区块链浏览器 (src/explorer/service.ts)
- ✅ 对话意图识别 (src/intent/router.ts)
- ✅ CLI命令扩展 (wallet/explorer/assistant)
- ✅ Gateway API 与 Web UI 页面
- ✅ 设计文档 (DESIGN.md)
- ✅ 数据库扩展 (wallet_accounts, wallet_permissions, wallet_audit_logs)

#### Features
- 多账户钱包与权限分级
- 审计日志记录
- 区块/交易/地址查询
- 对话接口意图识别与执行
- Web UI 钱包/浏览器页面

#### Testing
- 新增 28 个用例，钱包/意图/权限测试覆盖
- `pnpm vitest "extensions/blockchain-pos"` 通过

---

## [0.4.0] - 2026-02-09

### 阶段9-10完成 - POS迁移与多节点支持

#### Added
- ✅ Ethermint POS 设计文档 (DESIGN-POS.md)
- ✅ POS Docker 编排与脚本 (pos/*)
- ✅ POS 管理器与CLI命令
- ✅ POS Gateway API (status/topology/validators)
- ✅ POS 测试用例 (pos-config/pos-compose/pos-manager)

#### Features
- 5节点拓扑 (引导/验证者/哨兵)
- POS配置与多节点启动
- 状态与拓扑查询
#### Testing
- `pnpm vitest "extensions/blockchain-pos"` 通过

---

## 版本历史

- **0.1.0** (2026-02-07): 阶段1 - 基础框架搭建
- **0.2.0** (2026-02-07): 阶段2 - Docker容器化
- **0.3.0** (2026-02-09): 阶段3-8 - 钱包/浏览器/对话接口
- **0.4.0** (2026-02-09): 阶段9-10 - POS迁移与多节点
- **1.0.0** (计划中): 功能完整版本
