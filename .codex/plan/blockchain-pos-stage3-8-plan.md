# blockchain-pos 阶段3-8开发计划

## 目标与关键任务

### 阶段3：容器管理服务（目标 2026-02-09）
- 新增 `src/docker/manager.ts`、`src/docker/types.ts`
- 实现 `start/stop/restart/status/logs`
- 衔接 `src/cli/commands.ts` 与 `src/gateway/routes.ts`
- 新增 `test/docker-manager.test.ts`

### 阶段4：RPC与质押管理（目标 2026-02-12）
- 新增 `src/rpc/client.ts`
- 新增 `src/staking/contract.ts`
- 质押/取回/奖励查询与交易发送
- 对接数据库表 `staking_records/reward_claims/node_status`

### 阶段5：CLI命令完善（目标 2026-02-14）
- `blockchain start/stop/restart/status` 接入容器管理
- `stake deposit/withdraw/balance/claim/history` 接入 RPC+DB
- 统一输出与错误处理

### 阶段6：HTTP API完善（目标 2026-02-16）
- `/api/blockchain/status` 实现真实查询
- `/api/blockchain/stake`（GET/POST）实现
- `/api/blockchain/rewards/claim` 实现
- `/api/blockchain/history` 实现

### 阶段7：Web UI集成（目标 2026-02-18）
- `http://localhost:18789/blockchain` 页面实现
- 展示节点状态/质押数据/奖励
- 对接 HTTP API

### 阶段8：测试与文档（目标 2026-02-20）
- CLI/RPC/HTTP/UI 核心用例测试
- 更新 README 与使用文档
- 补充配置与安全说明
