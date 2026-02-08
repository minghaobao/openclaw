# RuleOS DOU OpenClaw 扩展

RuleOS DOU 平台集成扩展,支持 Token 查询、钱包管理和链上交互。

## 功能特性

### ✅ 已实现功能

#### 1. Token 查询
- 📋 Token 列表查询 (支持分页)
- 🔍 Token 详情查询
- 💹 市场数据实时查询
- 📊 JSON 格式导出

#### 2. 钱包管理
- 💼 查看钱包信息
- 💰 查询余额
- 💸 发送 ETH
- 🔐 私钥管理

#### 3. 配置管理
- ⚙️ 查看扩展配置
- 🔧 支持自定义 RPC URL
- 🌐 Chain ID 配置

### ✅ 智能合约交互功能

#### Token 交易
- 💰 查询 Token 余额
- ✅ 授权 Token
- 💸 转账 Token
- 🛒 买入 Token
- 💰 卖出 Token

#### DOU 发射 (deploy 页面)
- 🚀 **发射 DOU**：调用 `launch/pre` 获取接收地址，向该地址转 **10 ETH** 后后台自动发射 DOU（约需几分钟）

#### 话题与任务
- 📝 创建话题
- 🎯 创建任务
- 💬 评论话题
- 👍 点赞话题

#### 治理投票
- 📋 创建提案
- 🗳️ 投票表决
- ⚡ 执行提案
- 🔍 查询提案详情
- 📊 查询投票权重

## 快速开始

### 1. 安装配置

扩展已集成到 OpenClaw,通过配置文件启用:

```json
{
  "plugins": {
    "entries": {
      "ruleos-dou": {
        "enabled": true,
        "config": {
          "apiBaseUrl": "https://dou-testnet.ruleos.com",
          "chainId": 801,
          "rpcUrl": "https://rpc-testnet.ruleos.com",
          "walletPrivateKey": "0x...",
          "monitorIntervalMs": 60000
        }
      }
    }
  }
}
```

### 2. 创建钱包

```bash
# 生成新钱包
cd extensions/ruleos-dou
pnpm dlx tsx scripts/create-wallet.ts

# 从水龙头获取测试 token
# 访问: https://testnet-faucet.ruleos.com/
# 粘贴钱包地址,领取 10 ETH + 10000 USDT
```

### 3. 查询余额

```bash
cd extensions/ruleos-dou
pnpm dlx tsx scripts/check-balance.ts
```

## CLI 命令参考

### 配置命令

```bash
# 查看当前配置
openclaw dou config

# JSON 格式输出
openclaw dou config --json
```

### Token 查询

```bash
# 查询 Token 列表
openclaw dou token list

# 分页查询
openclaw dou token list --limit 20 --page 2

# JSON 格式输出
openclaw dou token list --json

# 查询 Token 详情
openclaw dou token info <token_address>

# 示例
openclaw dou token info 0xaEa5b19cF31a5C263e30E8413517af369eF610a7
```

### 钱包管理

```bash
# 查看钱包信息
openclaw dou wallet info

# 查询地址余额
openclaw dou wallet balance

# 查询指定地址余额
openclaw dou wallet balance 0x1234...

# 发送 ETH
openclaw dou wallet send <to_address> <amount>

# 示例
openclaw dou wallet send 0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0 0.1
```

### Token 交易

```bash
# 查询 Token 余额
openclaw dou token balance <token_address>

# 授权 Token
openclaw dou token approve <token_address> <spender_address> <amount>

# 转账 Token
openclaw dou token transfer <token_address> <to_address> <amount>

# 买入 Token
openclaw dou token buy <token_address> <amount> --max-eth 1.0

# 卖出 Token
openclaw dou token sell <token_address> <amount> --min-eth 0.001
```

### DOU 发射 (deploy 页面流程)

与 [dou-testnet.ruleos.com/deploy](https://dou-testnet.ruleos.com/deploy) 页面一致：调用接口获取接收地址，向该地址转 10 ETH 后后台发射 DOU。

```bash
# 发射 DOU（默认转 10 ETH，并轮询等待创建完成）
openclaw dou deploy --name "我的项目" --symbol "MYP"

# 指定转账金额（ETH）
openclaw dou deploy --name "我的项目" --symbol "MYP" --amount 10

# 只完成转账，不轮询等待创建完成
openclaw dou deploy --name "我的项目" --symbol "MYP" --no-wait
```

流程说明：
1. 调用 `POST /api/v1/organization/token/launch/pre` 获取 `receiveAddress`
2. 使用配置的钱包向 `receiveAddress` 转账 10 ETH（可改 `--amount`）
3. 后台收到款后自动发射 DOU，约需几分钟；不加 `--no-wait` 时会轮询组织列表直到创建成功或超时

**注意**：该接口目前要求「已登录或已连接钱包」；在无浏览器会话的纯 CLI 环境下可能返回 `2001` 或 `500`，导致无法拿到 `receiveAddress`。若需不依赖浏览器、稳定创建 DOU，请使用**智能合约方式**（见下方「通过智能合约创建 DOU」或 [docs/LAUNCH_PRE_RESEARCH.md](docs/LAUNCH_PRE_RESEARCH.md)）。

### 话题与任务

```bash
# 创建话题
openclaw dou quest create-topic \
  --title "讨论技术方案" \
  --content "关于新功能的技术选型讨论" \
  --tags "技术,讨论"

# 创建任务
openclaw dou quest create-quest \
  --title "开发新功能" \
  --description "实现用户认证模块" \
  --reward 100 \
  --deadline 7

# 评论话题
openclaw dou quest comment <topic_id> "我赞同这个方案"

# 点赞话题
openclaw dou quest like <topic_id>
```

### 治理投票

```bash
# 创建提案
openclaw dou governance create-proposal \
  --title "升级智能合约" \
  --description "将合约升级到 v2.0 版本" \
  --voting-period 7

# 投票
openclaw dou governance vote <proposal_id> yes --reason "我支持这个升级"
openclaw dou governance vote <proposal_id> no --reason "需要更多测试"

# 执行提案
openclaw dou governance execute <proposal_id>

# 查询提案详情
openclaw dou governance proposal <proposal_id>

# 查询投票权重
openclaw dou governance voting-power
openclaw dou governance voting-power 0x...
```

## 输出示例

### Token 列表

```
📊 Token 列表 (第 1 页,共 9 个)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🪙 Doge (Doge)
   地址: 0xaEa5b19cF31a5C263e30E8413517af369eF610a7
   年龄: 7d
   价格: $0.00
   市值: $1.65M
   流动性: $331.12K
   持有者: 11
   24h 变化: +0.00%
   24h 交易量: $0.00
```

### Token 详情

```
🪙 Token 详情
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
名称: Doge (Doge)
地址: 0xaEa5b19cF31a5C263e30E8413517af369eF610a7
Chain ID: 801
总供应量: 1,000,000,000
描述: Doge
创建时间: 7天前

📈 市场数据
价格: $0.00
市值: $1.65M
流动性: $331.12K
进度: 100.00%
24h 交易量: $0.00
24h 变化: +0.00%

👥 持有者信息
总成员数: 11
有效持有者: 4
金库占比: 37.58%

🏷️ 其他信息
发行类型: BondingCurve
是否热门: 是 🔥
任务完成度: 2/2
交易所地址: 0xcC517b3AD031C4437e28A9a9BD1789F5697a1fbc
```

### 钱包信息

```
💼 钱包信息
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
地址: 0xDBD62Ef1e54e58E8b75ddb80baeCA82E79748E03
余额: 10.0 ETH
Chain ID: 801
当前区块: 11,991,076
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## 技术架构

### 项目结构

```
extensions/ruleos-dou/
├── package.json              # 扩展配置
├── index.ts                  # 插件入口
├── README.md                 # 本文档
├── .wallet.json              # 钱包信息(git 已忽略)
├── src/
│   ├── types.ts              # 类型定义
│   ├── config-schema.ts      # 配置 Schema
│   ├── client/
│   │   └── api-client.ts     # API 客户端
│   ├── cli/
│   │   └── commands.ts       # CLI 命令
│   └── wallet/
│       └── provider.ts       # 钱包提供者
└── scripts/
    ├── create-wallet.ts      # 钱包生成脚本
    └── check-balance.ts      # 余额查询脚本
```

### 核心模块

#### API 客户端 (`src/client/api-client.ts`)
- RESTful API 封装
- 自动添加必需请求头
- 响应数据解包
- 错误处理

#### 钱包提供者 (`src/wallet/provider.ts`)
- ethers.js 钱包封装
- 交易签名
- 余额查询
- Gas 估算

#### CLI 命令 (`src/cli/commands.ts`)
- Token 查询命令
- 钱包管理命令
- 配置查看命令

## RuleOS Testnet 信息

| 项目 | 值 |
|------|-----|
| Network Name | RuleOS Testnet |
| Chain ID | 801 |
| RPC URL | https://rpc-testnet.ruleos.com |
| Block Explorer | https://testnet-scan.ruleos.com |
| Faucet | https://testnet-faucet.ruleos.com |
| Platform | https://dou-testnet.ruleos.com |

## API 端点

### Token API
- `POST /launch-api/v2/tokeninfo/tokens` - Token 列表
- `GET /launch-api/v1/tokeninfo/tokendetail` - Token 详情
- `GET /launch-api/v1/tokeninfo/tokendetail/volume` - Token 交易量

### 组织 API
- `POST /api/v1/organization/config` - 组织配置
- `POST /api/v1/organization/detail` - 组织详情
- `POST /api/v1/organization/token/list` - 组织 Token 列表

## 关键技术点

### 1. API 请求格式

所有 API 请求必须包含以下请求头:
```typescript
{
  'Content-Type': 'application/json',
  'token': 'undefined',
  'User-Agent': 'Mozilla/5.0 ...',
  'Referer': 'https://dou-testnet.ruleos.com/...'
}
```

### 2. 响应数据结构

Token 列表:
```typescript
{
  code: 200,
  msg: "success",
  data: {
    tokens: DouToken[],
    total: number,
    page: number,
    size: number
  }
}
```

Token 详情:
```typescript
{
  code: 200,
  msg: "success",
  data: DouToken
}
```

### 3. 数字字段处理

API 返回的数字字段(price, marketCap, liquidity 等)是字符串格式,需要使用 `parseFloat()` 转换:

```typescript
const price = parseFloat(token.price);
const marketCap = parseFloat(token.marketCap);
```

### 4. 时间处理

Token 创建时间使用 Unix 时间戳(`deployTime`),计算年龄:

```typescript
const ageSeconds = Math.floor(Date.now() / 1000) - token.deployTime;
const ageDays = Math.floor(ageSeconds / 86400);
```

## 通过智能合约创建 DOU（不依赖 launch/pre）

若 `openclaw dou deploy` 因接口认证失败无法使用，可采用**智能合约方式**创建 DOU（无需浏览器、已验证可行）：

1. 部署 Token 合约（字节码中初始接收地址改为自己的钱包）
2. 对该 Token 执行 `approve(factoryAddress, maxUint256)`
3. 使用 FairLaunch Factory 的 createFairLaunch 调用（参数中 Token 地址替换为刚部署的地址）

脚本：**`final-create-dou-via-contract.ts`**（需同目录下 `.test-wallet.json` 及 `tx-data-Token-Deploy.txt`、`tx-data-Create-FairLaunch.txt`）。

```bash
cd extensions/ruleos-dou
node --import tsx final-create-dou-via-contract.ts
```

详见 [DOU_CREATION_METHOD_FOUND.md](DOU_CREATION_METHOD_FOUND.md)、[docs/LAUNCH_PRE_RESEARCH.md](docs/LAUNCH_PRE_RESEARCH.md)。

---

## 智能合约使用说明

⚠️ **合约地址配置**

部分智能合约功能需要先配置合约地址:

1. **已配置的功能** (可直接使用):
   - Token 交易 (买入/卖出) - 使用 EXCHANGE 地址
   - Token 基础操作 (余额/授权/转账) - 使用 Token 地址

2. **需要配置的功能**:
   - DOU 项目创建 - 需要 `DOU_FACTORY` 地址
   - 话题/任务管理 - 需要 `DOU_QUEST` 地址
   - 治理投票 - 需要 `DOU_GOVERNANCE` 地址

3. **如何配置**:
   - 访问 [RuleOS 区块浏览器](https://testnet-scan.ruleos.com)
   - 查找对应的合约地址
   - 更新 `extensions/ruleos-dou/src/contracts/abis.ts` 中的 `CONTRACT_ADDRESSES`

## 安全注意事项

⚠️ **重要提示**

1. `.wallet.json` 已添加到 `.gitignore`,不要提交到 git
2. 测试网钱包仅用于开发测试
3. 不要在主网使用相同的私钥
4. 私钥一旦泄露无法找回,请妥善保管
5. 所有交易都需要消耗 Gas,确保钱包有足够的 ETH 余额
6. 交易一旦上链无法撤销,请谨慎操作

## 故障排查

### 问题: API 返回 201 错误

**原因**: 缺少必需的请求头

**解决**: 确保请求包含 `User-Agent` 和 `Referer` 头

### 问题: 钱包未配置

**原因**: 未设置 `walletPrivateKey`

**解决**:
1. 运行 `create-wallet.ts` 生成钱包
2. 将私钥添加到配置文件

### 问题: 余额不足

**原因**: 钱包没有足够的 ETH

**解决**: 访问水龙头获取测试 token

### 问题: 智能合约地址未配置

**原因**: 部分合约地址需要通过区块浏览器查找

**解决**:
- 访问 https://testnet-scan.ruleos.com 查找合约地址
- 更新 `src/contracts/abis.ts` 中的 `CONTRACT_ADDRESSES`
- 已知地址:
  - PLATFORM: `0x9b86c44E05a10ed9ac8335b13b8353cB9e1141B5`
  - EXCHANGE: `0xcC517b3AD031C4437e28A9a9BD1789F5697a1fbc`
- 待确认地址: DOU_FACTORY, DOU_GOVERNANCE, DOU_QUEST

## 开发路线图

### Phase 1: 只读功能 ✅
- [x] Token 列表查询
- [x] Token 详情查询
- [x] 钱包余额查询
- [x] 配置管理

### Phase 2: 钱包功能 ✅
- [x] 创建钱包
- [x] 查询余额
- [x] 发送 ETH

### Phase 3: 智能合约交互 ✅
- [x] 创建 DOU 项目
- [x] 发起话题/任务
- [x] Token 交易 (买入/卖出/授权/转账)
- [x] 治理投票 (创建/投票/执行提案)

### Phase 4: 高级功能 📋
- [ ] 价格监控
- [ ] 自动交易
- [ ] 数据分析
- [ ] 通知推送

## 贡献指南

欢迎贡献代码!请遵循以下步骤:

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 许可证

MIT License

## 相关链接

- [RuleOS 官网](https://ruleos.com)
- [DOU 平台](https://dou-testnet.ruleos.com)
- [区块浏览器](https://testnet-scan.ruleos.com)
- [OpenClaw 文档](https://docs.openclaw.ai)

## 联系方式

- Issues: [GitHub Issues](https://github.com/openclaw/openclaw/issues)
- Discussions: [GitHub Discussions](https://github.com/openclaw/openclaw/discussions)

---

**Built with ❤️ by the OpenClaw community**
