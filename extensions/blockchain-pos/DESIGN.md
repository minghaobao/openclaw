# 区块链浏览器与内置钱包设计

## 目标
- 提供 OpenClaw 内置钱包与区块链浏览器能力
- 支持多账户、权限分级、审计日志
- 通过 CLI/Gateway/Web UI 暴露一致能力
- 提供对话接口的指令集与意图识别算法

## 模块划分
- `wallet`: 钱包账户与权限
- `explorer`: 区块链浏览器查询
- `intent`: 对话意图识别与执行
- `audit`: 审计日志记录
- `gateway`: HTTP API 与页面渲染
- `cli`: 终端命令集成

## 数据模型
- `wallet_accounts`
  - `id` UUID
  - `name` 账户名称
  - `address` 钱包地址
  - `encrypted_private_key` 加密私钥
  - `is_default` 是否默认
- `wallet_permissions`
  - `actor_id` 调用者标识
  - `role` 角色
- `wallet_audit_logs`
  - `actor_id` 调用者
  - `action` 动作
  - `target` 目标对象
  - `result` success/denied/error
  - `metadata` JSON
- `wallet_tx_requests`
  - 预留交易请求

## 权限分级
- 角色
  - `owner`: 全权限
  - `admin`: 写入与发送交易
  - `operator`: 发送交易
  - `viewer`: 只读
- 权限
  - `wallet.read`, `wallet.write`, `wallet.sign`, `wallet.send`
  - `explorer.read`, `chain.read`, `assistant.use`
- 角色映射由 `wallet_permissions` 存储
- Gateway 默认角色来自 `blockchain.wallets.defaultActorRole`

## 钱包安全
- 私钥使用 AES-256-GCM 加密
- 主密钥通过 `OPENCLAW_WALLET_MASTER_KEY` 注入
- 未配置主密钥时禁止私钥读写

## 对话接口指令
- 钱包
  - `wallet.list`: 列表
  - `wallet.default`: 默认钱包
- 浏览器
  - `explorer.block`: 区块查询
  - `explorer.tx`: 交易查询
  - `explorer.address`: 地址查询
- 状态
  - `chain.status`: 节点状态

## 意图识别算法
- 规则优先
  - 正则识别 txHash/address/blockNumber
  - 关键词识别（状态/区块/交易/地址/钱包/列表/默认）
- 置信度 0.2-0.9
- 未匹配返回 `unknown`

## Gateway API
- `GET /api/blockchain/wallet/accounts`
- `POST /api/blockchain/wallet/import`
- `POST /api/blockchain/wallet/default`
- `GET /api/blockchain/wallet/audit`
- `GET /api/blockchain/explorer/block`
- `GET /api/blockchain/explorer/tx`
- `GET /api/blockchain/explorer/address`
- `POST /api/blockchain/assistant`

## CLI
- `openclaw blockchain wallet list|import|set-default|audit`
- `openclaw blockchain explorer block|tx|address`
- `openclaw blockchain assistant <text>`

## Web UI
- `/blockchain`: 状态面板
- `/blockchain/wallet`: 钱包管理
- `/blockchain/explorer`: 浏览器查询
