# 合约地址查找指南

本文档说明如何查找 RuleOS DOU 平台的智能合约地址。

## 已确认的合约地址

从页面分析和网络抓包中已确认以下合约地址:

### Chain ID 801 (RuleOS Testnet)

| 合约名称 | 地址 | 来源 | 用途 |
|---------|------|------|------|
| PLATFORM | `0x9b86c44E05a10ed9ac8335b13b8353cB9e1141B5` | Token API 响应 (platAddress) | 平台主合约 |
| EXCHANGE | `0xcC517b3AD031C4437e28A9a9BD1789F5697a1fbc` | Token API 响应 (exchangeAddress) | Bonding Curve 交易所 |
| MULTICALL | `0xb1739e98feeade4bf777b50d39c034666fd1ffbb` | CVerseCoreConfig (multiCallAddressConfig[801]) | 批量调用合约 |

## 待确认的合约地址

以下合约地址尚未在页面代码中找到,需要通过其他方式获取:

### 1. DOU_FACTORY (DOU 项目工厂合约)

**用途**: 创建新的 DOU 组织项目

**查找方法**:

#### 方法 1: 通过创建项目抓包

1. 在 DOU 平台手动创建一个测试项目
2. 使用浏览器开发者工具的 Network 标签
3. 查找创建项目时发送的交易
4. 从交易的 `to` 字段获取 Factory 合约地址

#### 方法 2: 通过 PLATFORM 合约追踪

```bash
# 使用 cast 工具查询 PLATFORM 合约
cast call 0x9b86c44E05a10ed9ac8335b13b8353cB9e1141B5 \
  "factory()" \
  --rpc-url https://rpc-testnet.ruleos.com
```

#### 方法 3: 查询合约事件

```bash
# 查找 DOUCreated 事件
cast logs \
  --address 0x9b86c44E05a10ed9ac8335b13b8353cB9e1141B5 \
  "DOUCreated(address,string,address)" \
  --from-block 0 \
  --rpc-url https://rpc-testnet.ruleos.com
```

### 2. DOU_GOVERNANCE (治理合约)

**用途**: 创建提案、投票、执行提案

**查找方法**:

#### 方法 1: 通过创建提案抓包

1. 加入一个现有的 DOU 组织
2. 尝试创建一个提案
3. 抓包查看交易的目标合约地址

#### 方法 2: 通过 DOU Token 合约查询

每个 DOU 项目可能有自己的治理合约,可以通过 DOU Token 合约查询:

```bash
# 查询特定 DOU 的治理合约
cast call <DOU_TOKEN_ADDRESS> \
  "governance()" \
  --rpc-url https://rpc-testnet.ruleos.com
```

### 3. DOU_QUEST (话题/任务合约)

**用途**: 创建话题、创建任务、评论、点赞

**查找方法**:

#### 方法 1: 通过创建话题抓包

1. 进入一个 DOU 项目的 Quest 页面
2. 创建一个测试话题
3. 抓包查看交易目标地址

#### 方法 2: 通过 DOU Token 合约查询

```bash
# 查询特定 DOU 的 Quest 合约
cast call <DOU_TOKEN_ADDRESS> \
  "quest()" \
  --rpc-url https://rpc-testnet.ruleos.com
```

## 实用工具和命令

### 1. 使用 cast 工具查询合约

安装 Foundry:
```bash
curl -L https://foundry.paradigm.xyz | bash
foundryup
```

查询合约信息:
```bash
# 获取合约代码
cast code <CONTRACT_ADDRESS> --rpc-url https://rpc-testnet.ruleos.com

# 调用只读函数
cast call <CONTRACT_ADDRESS> "<FUNCTION_SIGNATURE>" --rpc-url https://rpc-testnet.ruleos.com

# 查询交易
cast tx <TX_HASH> --rpc-url https://rpc-testnet.ruleos.com
```

### 2. 使用 ethers.js 脚本查询

创建 `scripts/find-contracts.ts`:

```typescript
import { JsonRpcProvider } from 'ethers';

const provider = new JsonRpcProvider('https://rpc-testnet.ruleos.com');

// 查询合约的所有交易
async function getContractTransactions(address: string, startBlock: number = 0) {
  const latestBlock = await provider.getBlockNumber();

  // 注意: RPC 可能有查询限制,建议分段查询
  for (let i = startBlock; i < latestBlock; i += 1000) {
    const logs = await provider.getLogs({
      fromBlock: i,
      toBlock: Math.min(i + 999, latestBlock),
      address: address,
    });

    console.log(`Block ${i} to ${Math.min(i + 999, latestBlock)}: ${logs.length} logs`);

    // 分析 logs 找到相关的合约调用
  }
}

getContractTransactions('0x9b86c44E05a10ed9ac8335b13b8353cB9e1141B5');
```

### 3. 浏览器抓包步骤

1. 打开浏览器开发者工具 (F12)
2. 切换到 Network 标签
3. 勾选 "Preserve log"
4. 过滤器输入 "eth_sendTransaction" 或 "eth_call"
5. 执行需要查找合约的操作
6. 查看请求详情中的 `params` 字段
7. `to` 字段即为合约地址

### 4. 查询已创建的 DOU 项目

如果已经有 DOU 项目,可以通过 API 查询其合约地址:

```bash
# 查询 DOU 详情
curl -X POST https://dou-testnet.ruleos.com/api/v1/organization/detail \
  -H "Content-Type: application/json" \
  -H "token: undefined" \
  -d '{"code": "YOUR_DOU_CODE"}'
```

响应中可能包含 governance、quest 等合约地址。

## 联系 RuleOS 团队

如果以上方法都无法找到合约地址,可以通过以下渠道联系 RuleOS 团队:

- 官方网站: https://ruleos.com
- DOU 平台: https://dou-testnet.ruleos.com
- 技术文档: 查找官方开发者文档
- 社区: Discord / Telegram (如有)

## 配置合约地址

找到合约地址后,更新 `src/contracts/abis.ts` 中的 `CONTRACT_ADDRESSES`:

```typescript
export const CONTRACT_ADDRESSES = {
  // ... 其他地址

  DOU_FACTORY: '0xYourFactoryAddressHere',
  DOU_GOVERNANCE: '0xYourGovernanceAddressHere',
  DOU_QUEST: '0xYourQuestAddressHere',
};
```

## 验证合约地址

找到地址后,务必验证其正确性:

### 1. 检查合约代码

```bash
cast code <CONTRACT_ADDRESS> --rpc-url https://rpc-testnet.ruleos.com
```

合约应该返回非空的字节码。

### 2. 测试合约调用

尝试调用合约的只读函数,确保它是正确的合约:

```typescript
import { Contract, JsonRpcProvider } from 'ethers';

const provider = new JsonRpcProvider('https://rpc-testnet.ruleos.com');
const contract = new Contract(
  '0xContractAddress',
  ['function name() view returns (string)'],
  provider
);

const name = await contract.name();
console.log(`Contract name: ${name}`);
```

### 3. 小额测试

在实际使用前,先用小额进行测试:

- 创建测试项目/提案/话题
- 确认交易成功执行
- 验证结果符合预期

## 常见问题

### Q: 为什么页面代码中找不到合约地址?

A: 现代 DApp 通常通过以下方式管理合约地址:
- 后端 API 动态配置
- 环境变量
- 配置服务
- 链上注册表

这样做的好处是可以灵活更新合约,无需重新部署前端。

### Q: 不同的 DOU 项目使用相同的合约吗?

A: 可能是混合模式:
- **工厂合约** (DOU_FACTORY): 全局唯一,所有项目共用
- **治理合约** (DOU_GOVERNANCE): 每个 DOU 可能有独立实例
- **Quest 合约** (DOU_QUEST): 每个 DOU 可能有独立实例

### Q: 如何确认找到的是正确的合约?

A: 验证步骤:
1. 检查合约是否有代码 (`cast code`)
2. 测试合约的公开只读函数
3. 小额测试实际交易
4. 对比官方文档或社区分享的地址

## 更新历史

- 2025-01-XX: 初始版本,记录已知地址和查找方法
- 待更新: 补充找到的新合约地址

## 贡献

如果您找到了缺失的合约地址,欢迎通过 PR 更新本文档! 🙏
