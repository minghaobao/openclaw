# RuleOS DOU 平台 API 前置调研报告

## ✅ 实现状态更新 (2026-02-07)

**MVP v2 完成**: OpenClaw 扩展已实现核心只读功能

**安装位置**: `extensions/ruleos-dou/`

**已实现功能**:
- ✅ Token 列表查询 (`openclaw dou token list [--limit N] [--page N]`)
- ✅ Token 详情查询 (`openclaw dou token info <address>`)
- ✅ JSON 格式输出支持 (`--json`)
- ✅ 分页支持 (`--page`, `--limit`)
- ✅ 配置查看 (`openclaw dou config`)

**关键技术点**:
1. API 请求需要添加 `User-Agent` 和 `Referer` 请求头
2. Token 列表响应: `{code, msg, data: {tokens: [], total, page, size}}`
3. Token 详情响应: `{code, msg, data: DouToken}`
4. 数字字段(price, marketCap等)以字符串格式返回,需要 parseFloat 转换
5. 年龄计算: `deployTime` 字段是 Unix 时间戳

**暂不可用**:
- ❌ DOU 详情查询 (API 返回 500,可能需要钱包认证)
- ❌ K 线数据查询 (未测试)
- ❌ 写操作(创建项目、发起话题等,需要钱包签名)

---

## 执行概要

通过对 https://dou-testnet.ruleos.com 的实际访问和网络抓包分析，确认该平台是一个基于 Vue.js 的 Web3 去中心化组织协作平台，主要通过 **RESTful API** 和 **智能合约交互** 的混合模式运行。

**关键发现:**
- ✅ 平台提供完整的 REST API（无需智能合约调用即可查询数据）
- ✅ 身份认证基于 Web3 钱包（WalletConnect, MetaMask）
- ✅ 平台使用 Chain ID 801（RuleOS Testnet）
- ✅ 核心功能包括: Token 发行、DOU 管理、治理提案、任务系统
- ⚠️ API 文档未公开，端点通过网络抓包获取

---

## 平台架构

### 技术栈
- **前端**: Vue 3.2.47 + TypeScript
- **图表**: TradingView Charting Library
- **Web3**: ethers.js, WalletConnect
- **区块链**: RuleOS Testnet (Chain ID: 801)
- **插件系统**: `@cverse/plugin-*` 系列包

### 核心概念模型

```
DOU (Decentralized Organization)
  ├── Token (代币)
  │   ├── 合约地址
  │   ├── 名称和符号
  │   ├── 总供应量
  │   └── 市场数据 (价格、流动性、市值)
  │
  ├── Treasury (金库)
  │   ├── 金库地址
  │   ├── 当前余额
  │   └── 初始金库数量
  │
  ├── Members (成员)
  │   └── 钱包地址列表
  │
  ├── Governance (治理)
  │   ├── 预算提案
  │   ├── 管理员选举
  │   └── 投票机制
  │
  ├── Quest (任务)
  │   ├── 任务描述
  │   ├── 奖励预算
  │   ├── 参与者
  │   └── 状态生命周期
  │
  └── NFT Market (NFT 市场)
```

---

## API 端点详细分析

### 1. 组织/项目相关 API

#### `POST /api/v1/organization/config`
- **用途**: 获取组织配置信息
- **请求方式**: POST
- **观察到的调用**: 页面加载时首次调用
- **推测参数**:
  ```json
  {
    "orgId": "string (可选)"
  }
  ```

#### `GET /api/v1/organization/detail`
- **用途**: 获取组织详情
- **请求方式**: GET
- **观察时长**: ~667ms
- **返回数据包含**:
  - 组织名称、描述
  - Token 信息
  - 成员数量
  - 金库信息
  - 治理数据

#### `GET /api/v1/organization/token/list`
- **用途**: 获取组织的 Token 列表
- **请求方式**: GET
- **观察时长**: ~817ms (第一次), ~117ms (后续)
- **多次调用**: 是（实时更新）

---

### 2. Token 相关 API

#### `POST /launch-api/v2/tokeninfo/tokens`
- **用途**: 获取 Token 列表（用于浏览页）
- **请求方式**: POST
- **观察时长**: ~3891ms
- **返回字段**（推测）:
  ```typescript
  {
    items: Array<{
      address: string;          // Token 合约地址
      name: string;             // Token 名称
      symbol: string;           // Token 符号
      age: string;              // 创建时间（如 "6d"）
      liq: number;              // 流动性 (USD)
      mc: number;               // 市值 (USD)
      holders: number;          // 持有者数量
      treasury: number;         // 金库占比 (%)
      txs24h: number;           // 24小时交易数
      vol24h: number;           // 24小时交易量
      price: number;            // 当前价格
      change24h: number;        // 24小时涨跌幅 (%)
    }>;
    total: number;
  }
  ```

#### `GET /launch-api/v1/tokeninfo/tokendetail`
- **用途**: 获取单个 Token 详情
- **请求方式**: GET
- **查询参数**:
  ```
  chainid=801
  tokenAddr=0xaea5b19cf31a5c263e30e8413517af369ef610a7
  ```
- **观察到**: 同一个 Token 多次调用（实时数据更新）
- **观察时长**: 600ms - 1500ms

#### `GET /launch-api/v1/tokeninfo/tokendetail/volume`
- **用途**: 获取 Token 交易量数据
- **请求方式**: GET
- **查询参数**: 同 tokendetail
- **观察时长**: ~426ms - ~498ms

#### `GET /launch-api/v1/kline/history`
- **用途**: 获取 K 线历史数据（用于图表）
- **请求方式**: GET
- **查询参数**:
  ```
  chain_id=801
  token_address=0xaea5b19cf31a5c263e30e8413517af369ef610a7
  from=1769838099000        // 时间戳（毫秒）
  to=1770439207000          // 时间戳（毫秒）
  period=60                 // K 线周期（分钟）
  ```
- **观察时长**: ~721ms

---

### 3. 引擎相关 API

#### `GET /api/v1/engine/versions`
- **用途**: 获取引擎版本信息
- **请求方式**: GET
- **观察时长**: ~98ms

#### `GET /api/v1/engine/list`
- **用途**: 获取引擎列表
- **请求方式**: GET
- **观察时长**: ~701ms
- **推测**: 用于治理提案或任务的引擎配置

---

### 4. 治理相关 API（推测）

基于页面功能，治理系统应包含以下 API（未直接观察到，需进一步交互测试）:

```
GET  /api/v1/governance/proposals          # 获取提案列表
POST /api/v1/governance/proposals          # 创建提案
GET  /api/v1/governance/proposals/:id      # 获取提案详情
POST /api/v1/governance/proposals/:id/vote # 投票

GET  /api/v1/governance/elections          # 获取选举列表
POST /api/v1/governance/elections/:id/apply    # 申请候选人
POST /api/v1/governance/elections/:id/vote     # 投票选举
```

**观察到的提案状态**:
- `Approved` - 已通过
- `Applying/Voting` - 申请/投票中
- `Ended` - 已结束

---

### 5. 任务(Quest)相关 API（推测）

```
GET  /api/v1/quest/list                    # 获取任务列表
POST /api/v1/quest/create                  # 创建任务
GET  /api/v1/quest/:id                     # 获取任务详情
POST /api/v1/quest/:id/participate         # 参与任务
POST /api/v1/quest/:id/submit              # 提交任务成果
```

**观察到的任务状态**:
- `Airdropping` - 空投中
- `Creating` - 创建中
- `Ended` - 已结束

**任务示例**:
1. **第一期线上参会奖励** - 预算: 30,000 Doge
2. **分享NOVA材料到微信朋友圈** - 预算: 425,000 Doge
3. **Early Bird Reward Plan** - 预算: 10,000,000 Doge
4. **Co-Creation Quest: Logo & Main Visual Design** - 预算: 2,000,000 Doge
5. **Co-Creation Quest: Name and Description** - 预算: 2,000,000 Doge

---

## 身份认证机制

### Web3 钱包连接

**观察到的钱包支持**:
- WalletConnect
- MetaMask (通过 Web3Modal)

**认证流程**（推测）:
1. 用户点击 "Connect" 按钮
2. 选择钱包类型（WalletConnect / MetaMask）
3. 钱包弹出连接请求
4. 用户批准连接
5. 前端获取钱包地址
6. 服务端验证签名（可能使用 EIP-191 或 EIP-712）
7. 返回 session token

**关键库**:
- `@cverse/core-connector-beta@0.0.1`
- `@walletconnect/*`
- Web3Modal (api.web3modal.org)

---

## 数据模型定义

### Token 数据结构

```typescript
interface DouToken {
  address: string;           // 合约地址
  name: string;              // Token 名称
  symbol: string;            // Token 符号
  decimals: number;          // 精度
  totalSupply: string;       // 总供应量
  douCode: string;           // DOU 代码 (如 "BTL73HF")
  orgId: number;             // 组织 ID

  // 市场数据
  price: number;             // 当前价格 (USD)
  marketCap: number;         // 市值 (USD)
  liquidity: number;         // 流动性 (USD)
  volume24h: number;         // 24小时交易量 (USD)
  change24h: number;         // 24小时涨跌幅 (%)
  txs24h: number;            // 24小时交易数
  holders: number;           // 持有者数量

  // 金库数据
  treasuryPercent: number;   // 金库占比 (%)
  treasuryAddress: string;   // 金库地址
  treasuryBalance: string;   // 金库余额
  initialTreasury: string;   // 初始金库

  // 时间
  createdAt: string;         // 创建时间
  age: string;               // 年龄 (如 "6d")
}
```

### DOU (组织) 数据结构

```typescript
interface DOU {
  id: number;                // 组织 ID
  code: string;              // DOU 代码 (如 "BTL73HF")
  name: string;              // 组织名称
  description: string;       // 组织描述
  avatar: string;            // 头像 URL
  banner: string;            // 横幅 URL

  // Token 信息
  tokenAddress: string;      // Token 合约地址
  tokenName: string;         // Token 名称
  tokenSymbol: string;       // Token 符号

  // 成员信息
  memberCount: number;       // 成员数量
  members: string[];         // 成员钱包地址列表

  // 统计信息
  onchainLogs: number;       // 链上日志数 (OL)
  proposalCount: number;     // 提案数量
  questCount: number;        // 任务数量

  // 金库
  treasuryAddress: string;   // 金库地址

  // 治理质押
  stakingAmount: string;     // 质押数量
  stakerCount: number;       // 质押者数量

  // 时间
  createdAt: string;         // 创建时间
}
```

### 治理提案数据结构

```typescript
interface GovernanceProposal {
  id: number;                // 提案 ID
  title: string;             // 提案标题
  description: string;       // 提案描述
  type: 'budget' | 'election' | 'general'; // 提案类型

  // 预算提案特有
  budgetAmount?: string;     // 预算金额
  budgetToken?: string;      // 预算代币符号

  // 时间
  startDate: string;         // 开始时间
  endDate: string;           // 结束时间

  // 状态
  status: 'Approved' | 'Rejected' | 'Applying/Voting' | 'Ended';

  // 投票
  voteCount: number;         // 投票数量
}
```

### 任务(Quest)数据结构

```typescript
interface Quest {
  id: number;                // 任务 ID
  title: string;             // 任务标题
  description: string;       // 任务描述

  // 奖励
  rewardAmount: string;      // 奖励金额
  rewardToken: string;       // 奖励代币符号

  // 时间
  startDate: string;         // 开始时间
  endDate: string;           // 结束时间

  // 状态
  status: 'Airdropping' | 'Creating' | 'Ended';

  // 参与
  participantCount: number;  // 参与者数量
}
```

---

## URL 路由结构

```
/explore/token                              # Token 浏览页
/dou/:douCode/basic/trade?orgId=:orgId      # DOU 交易页
/dou/:douCode/basic/info?orgId=:orgId       # DOU 信息页
/dou/:douCode/basic/governance?orgId=:orgId # DOU 治理页
/dou/:douCode/basic/quest?orgId=:orgId      # DOU 任务页
/dou/:douCode/basic/nft-market?orgId=:orgId # DOU NFT 市场页
/dou/:douCode/basic/dapp-plaza?orgId=:orgId # DOU Dapp 广场页
```

**关键参数**:
- `douCode`: DOU 的唯一标识符 (如 "BTL73HF")
- `orgId`: 组织 ID (数字，如 528)

---

## 智能合约交互

### 观察到的合约调用

```javascript
// MultiCall 合约调用
----CONTRACT---- <MultiCall> --- Signer 0xD5...
```

**关键合约** (推测):
- `FairLaunchV2` - Token 发行合约
- `IUniswapV2Router02` - DEX 路由合约
- `MultiCall` - 批量调用合约

**合约库**: `ethers.js` (版本 5.x，基于日志中的 `html-ethers5`)

---

## WebSocket 连接

平台使用 WebSocket 进行实时数据推送:

```
wss://dou-testnet.ruleos.com/socket
```

**观察到的事件**:
- `WebSocket connected` - 连接成功
- `WebSocket not connected` - 连接失败
- 可能用于实时价格更新、新提案通知、任务状态变更等

---

## 实施建议

### 1. API 客户端实现策略

**优先级 1: 只读功能** (无需钱包签名)
- ✅ Token 列表查询
- ✅ Token 详情查询
- ✅ DOU 详情查询
- ✅ 治理提案列表
- ✅ 任务列表
- ✅ K 线数据

**优先级 2: 写入功能** (需要钱包签名)
- ⚠️ 创建 DOU
- ⚠️ 创建提案
- ⚠️ 投票
- ⚠️ 创建任务
- ⚠️ 参与任务

**技术方案**:
```typescript
// 1. 纯 API 调用（无需钱包）
const client = createDouApiClient({
  baseUrl: 'https://dou-testnet.ruleos.com',
  chainId: 801
});

// 2. 需要钱包签名的操作
const signer = new ethers.Wallet(privateKey, provider);
const clientWithAuth = createDouApiClient({
  baseUrl: 'https://dou-testnet.ruleos.com',
  chainId: 801,
  signer: signer  // 用于签名认证
});
```

### 2. 认证实现建议

**方案 A: 环境变量私钥**（推荐用于 CLI）
```typescript
const privateKey = process.env.RULEOS_DOU_PRIVATE_KEY;
if (!privateKey) {
  throw new Error('RULEOS_DOU_PRIVATE_KEY not configured');
}
const signer = new ethers.Wallet(privateKey);
```

**方案 B: WalletConnect**（推荐用于 Web UI）
```typescript
// 使用 WalletConnect 进行认证
const provider = await EthereumProvider.create({
  projectId: 'bd9bc0d6a66db832268b35bc9bce97af',
  chains: [801],
  showQrModal: true
});
await provider.connect();
const signer = new ethers.providers.Web3Provider(provider).getSigner();
```

### 3. 监控服务实现

**轮询策略**:
```typescript
// 每 60 秒轮询一次 DOU 状态
setInterval(async () => {
  const dou = await client.getDOUDetail(douCode);
  // 检测状态变更
  if (dou.proposalCount > lastProposalCount) {
    // 发送通知: 新提案
  }
  if (dou.questCount > lastQuestCount) {
    // 发送通知: 新任务
  }
}, 60000);
```

**WebSocket 订阅**（如果可用）:
```typescript
const ws = new WebSocket('wss://dou-testnet.ruleos.com/socket');
ws.on('message', (data) => {
  const event = JSON.parse(data);
  if (event.type === 'proposal_created') {
    // 发送通知
  }
});
```

### 4. 缺失的 API 端点处理

**当前状态**: 许多 API 端点是推测的，需要进一步验证。

**验证方法**:
1. 创建测试钱包
2. 通过 Web UI 执行操作（创建提案、投票等）
3. 在浏览器开发者工具中抓取实际请求
4. 记录请求体和响应体格式
5. 更新 API 客户端实现

**备用方案**: 如果某些功能的 API 不可用，考虑直接调用智能合约:
```typescript
// 例如: 通过合约调用创建提案
const governanceContract = new ethers.Contract(
  governanceAddress,
  governanceABI,
  signer
);
const tx = await governanceContract.createProposal(
  title,
  description,
  budgetAmount
);
await tx.wait();
```

---

## 风险评估

| 风险 | 级别 | 影响 | 缓解措施 |
|------|------|------|---------|
| API 无公开文档 | **高** | 端点变更导致集成失败 | 1. 设计适配器模式，端点可配置<br>2. 添加版本检测和兼容性检查<br>3. 实现降级策略（仅查询功能） |
| 测试网不稳定 | **中** | 服务中断影响测试 | 1. 添加重试逻辑和超时处理<br>2. 提供离线 mock 模式<br>3. 缓存查询结果 |
| 写入操作需要测试网 ETH | **中** | 用户需要获取测试币 | 1. 文档中提供测试币获取指南<br>2. 优先实现只读功能<br>3. 提供演示账户 |
| Chain ID 801 可能不是最终版本 | **低** | 主网上线后需要适配 | 1. Chain ID 设为可配置<br>2. 支持多链部署 |
| 认证机制可能变更 | **中** | 当前认证方式失效 | 1. 抽象认证层<br>2. 支持多种认证方式<br>3. 持续监控平台更新 |

---

## 下一步行动

### 立即行动（开始编码前）

- [x] ✅ 访问 DOU 平台并抓包分析 API
- [ ] 🔄 创建测试钱包并获取测试网 ETH
- [ ] 🔄 通过 Web UI 执行写入操作（创建 DOU、创建提案、投票）并抓包
- [ ] 🔄 确认智能合约地址和 ABI（如需要）

### 短期目标（MVP）

- [ ] 实现 API 客户端基础架构
- [ ] 实现只读功能（Token 查询、DOU 查询）
- [ ] 实现 CLI 命令（`openclaw dou token list/info`）
- [ ] 编写单元测试（mock API）

### 中期目标

- [ ] 实现钱包认证层
- [ ] 实现写入功能（创建 DOU、创建提案、投票）
- [ ] 实现监控服务
- [ ] 添加 HTTP 路由和 Agent 工具

### 长期目标

- [ ] WebSocket 实时通知
- [ ] 智能合约直接交互（作为 API 备份）
- [ ] 多链支持（主网上线后）
- [ ] 性能优化和缓存策略

---

## 附录: 完整 API 端点清单

### 已确认端点

```
POST   /api/v1/organization/config
GET    /api/v1/organization/detail
GET    /api/v1/organization/token/list
POST   /launch-api/v2/tokeninfo/tokens
GET    /launch-api/v1/tokeninfo/tokendetail
GET    /launch-api/v1/tokeninfo/tokendetail/volume
GET    /launch-api/v1/kline/history
GET    /api/v1/engine/versions
GET    /api/v1/engine/list
```

### 推测端点（需验证）

```
# DOU 管理
POST   /api/v1/organization/create
PATCH  /api/v1/organization/:id
DELETE /api/v1/organization/:id

# 治理提案
GET    /api/v1/governance/proposals
POST   /api/v1/governance/proposals
GET    /api/v1/governance/proposals/:id
POST   /api/v1/governance/proposals/:id/vote
PATCH  /api/v1/governance/proposals/:id

# 选举
GET    /api/v1/governance/elections
GET    /api/v1/governance/elections/:id
POST   /api/v1/governance/elections/:id/apply
POST   /api/v1/governance/elections/:id/vote

# 任务
GET    /api/v1/quest/list
POST   /api/v1/quest/create
GET    /api/v1/quest/:id
POST   /api/v1/quest/:id/participate
POST   /api/v1/quest/:id/submit
PATCH  /api/v1/quest/:id
```

---

**调研完成时间**: 2026-02-07
**调研人员**: Claude Sonnet 4.5
**平台版本**: RuleOS DOU Testnet (Chain ID: 801)
