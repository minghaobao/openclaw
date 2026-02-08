# 架构更新说明 - 基于实际 DOU 合约 ABI

## 重大发现 🎯

通过分析实际的 DOU 合约 ABI 文档,我们发现了 RuleOS DOU 平台的真实架构:

**关键发现: 每个 DOU 组织有独立的合约实例!**

这与之前假设的"全局合约"架构完全不同。

## 实际架构

### 1. 合约组织结构

每个 DOU 组织包含以下独立合约:

```
DOU Organization (例如: BTL73HF)
├── Token (ERC20FixedAutoVote)      - DOU 的治理 Token
├── Governance (Gov)                 - 治理提案和投票
├── Quest                            - 任务和主题管理
├── Committee                        - 委员会管理
├── Vote                             - 投票权重计算
├── Vault (可选)                     - 金库资产管理
└── TokenPool (可选)                 - Token 池管理
```

### 2. 合约地址获取方式

**方法 1: 通过 API**
```bash
POST /api/v1/organization/detail
Body: {"code": "DOU_CODE"}

Response可能包含:
{
  "tokenAddress": "0x...",
  "governanceAddress": "0x...",
  "questAddress": "0x...",
  "committeeAddress": "0x...",
  "voteAddress": "0x...",
  ...
}
```

**方法 2: 通过 Token 合约查询**
```typescript
// DOU Token 合约可能包含引用
const governance = await tokenContract.governance();
const quest = await tokenContract.quest();
const committee = await tokenContract.committee();
```

### 3. 实际的 ABI 文件

已获取并集成的 ABI:

| 文件名 | 合约类型 | 用途 |
|--------|----------|------|
| `Gov.json` | 治理合约 | 创建提案、投票、执行 |
| `Quest.json` | 任务合约 | 创建主题、提交想法、领奖 |
| `Committee.json` | 委员会 | 委员会选举和管理 |
| `Vote.json` | 投票 | 投票权重计算 |
| `Vault.json` | 金库 | 资产管理 |
| `PoolToken.json` | Token 池 | 流动性管理 |
| `ERC20FixedAutoVote.json` | DOU Token | 带自动投票的 ERC20 |
| `FairLaunchV2.json` | 公平启动 | Token 发行 |
| `UniswapV2Pair.json` | 交易对 | DEX 流动性 |

## 代码更新

### 1. ABI 导入 (`src/contracts/abis.ts`)

```typescript
import GovABI from './Dou合约abi/Gov.json';
import QuestABI from './Dou合约abi/Quest.json';
// ... 其他 ABI

export {
  GovABI as DOU_GOVERNANCE_ABI,
  QuestABI as DOU_QUEST_ABI,
  // ...
};

// 新增: DOU 合约地址结构
export type DOUContracts = {
  governance: string;
  quest: string;
  committee: string;
  vote: string;
  vault?: string;
  tokenPool?: string;
  token: string;
};
```

### 2. 合约地址解析器 (`src/contracts/dou-resolver.ts`)

新增专门的解析器类,负责获取 DOU 组织的合约地址:

```typescript
export class DOUContractResolver {
  // 通过 API 获取
  async getContractsByAPI(douCode: string): Promise<DOUContracts | null>

  // 通过 Token 合约查询
  async getContractsByToken(tokenAddress: string): Promise<DOUContracts | null>

  // 自动选择最佳方式
  async resolveContracts(douCodeOrToken: string): Promise<DOUContracts | null>
}
```

### 3. 合约交互类更新 (`src/contracts/interactions.ts`)

**Quest 和 Governance 类现在需要 DOUContracts 参数:**

```typescript
// 之前 (错误)
const governance = new Governance(walletProvider);
governance.createProposal(...); // 使用全局地址

// 现在 (正确)
const contracts = await resolver.resolveContracts('BTL73HF');
const governance = new Governance(walletProvider, contracts);
governance.createProposal(...); // 使用该 DOU 的合约
```

### 4. Quest 合约实际接口

**发现的实际函数:**

- `depositPrize()` - 创建悬赏主题 (所有参与者分奖)
- `depositTopN()` - 创建排行榜主题 (Top N 获奖)
- `depositWeight()` - 创建加权主题 (按投票加权分配)
- `submitIdea()` - 提交想法/参与
- `claim()` - 领取奖励
- `getThemeInfo()` - 查询主题信息

**重要**: 不是简单的 "createTopic",而是更复杂的悬赏/竞赛机制!

### 5. Governance 合约实际接口

基于 OpenZeppelin Governor 标准:

- `propose()` - 创建提案 (标准 Governor 格式)
- `castVoteWithReasonAndParams()` - 投票 (支持 0/1/2)
- `execute()` - 执行提案
- `proposalVotes()` - 查询投票结果
- `hasVoted()` - 检查是否已投票
- `claim()` - 领取治理奖励

**重要**: 投票类型是 0(反对)/1(赞成)/2(弃权),不是 boolean!

## CLI 使用变化

### 之前的用法 (不再有效)

```bash
# 错误: 假设全局合约
openclaw dou governance create-proposal --title "测试"
```

### 现在的用法

```bash
# 正确: 指定 DOU 组织
openclaw dou governance create-proposal \
  --dou BTL73HF \
  --title "升级提案" \
  --description "..."

# 或使用 Token 地址
openclaw dou quest create-theme \
  --token 0xaEa5b19cF31a5C263e30E8413517af369eF610a7 \
  --theme "技术讨论" \
  --amount 1000
```

## 数据流

```
1. 用户指定 DOU (code 或 token)
   ↓
2. DOUContractResolver 解析合约地址
   ├─→ API 查询 (优先)
   └─→ 链上查询 (fallback)
   ↓
3. 获得 DOUContracts 结构
   ↓
4. 创建交互类实例
   - new Governance(provider, contracts)
   - new QuestManagement(provider, contracts)
   ↓
5. 调用合约函数
```

## 兼容性说明

### Token 交易 ✅ 无变化

Token 买卖使用全局 EXCHANGE 合约,不受影响:

```typescript
// 仍然有效
const trading = new TokenTrading(walletProvider);
trading.buyToken(tokenAddress, amount, maxEth);
```

### 治理和 Quest ⚠️ 需要更新

必须先获取 DOU 合约地址:

```typescript
// 必须的新流程
const resolver = createDOUResolver(apiClient, walletProvider);
const contracts = await resolver.resolveContracts(douCode);

const governance = new Governance(walletProvider, contracts);
const quest = new QuestManagement(walletProvider, contracts);
```

## 待办事项

- [ ] 更新 CLI 命令以接受 `--dou` 参数
- [ ] 实现 DOUContractResolver 的缓存机制
- [ ] 测试 API 响应的实际字段名
- [ ] 测试 Token 合约的 getter 函数
- [ ] 更新文档和使用示例

## 优势

1. **更灵活**: 每个 DOU 可以有不同的治理规则
2. **更安全**: 隔离性更好,一个 DOU 的问题不影响其他
3. **更可扩展**: 可以独立升级每个 DOU 的合约

## 注意事项

1. **性能**: 每次操作前需要解析合约地址,建议缓存
2. **API 依赖**: 如果 API 不可用,需要依赖链上查询
3. **错误处理**: 需要处理 DOU 不存在的情况

## 参考

- Gov 合约 ABI: `src/contracts/Dou合约abi/Gov.json`
- Quest 合约 ABI: `src/contracts/Dou合约abi/Quest.json`
- OpenZeppelin Governor: https://docs.openzeppelin.com/contracts/governance

---

**更新日期**: 2025-01-XX
**重要性**: 🔴 高 - 架构重大变更
