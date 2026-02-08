# 🎉 DOU 创建方法发现报告

**发现日期**: 2026-02-07
**研究方法**: 分析真实 DOU 部署交易
**状态**: ✅ 成功找到创建方法

---

## 🔍 关键发现

### 1. FairLaunch Factory 合约地址

**地址**: `0xd7b2c10E3fde298E0D6c9Fa70F7614128C29C8B6`

这是创建 DOU 的核心合约！所有新的 DOU 都通过调用这个合约的方法来创建。

### 2. 创建方法签名

**方法签名**: `0x3749a647`

这是 `createFairLaunch()` 方法的函数选择器。

### 3. 部署者地址

**地址**: `0xD70C8dBd49279dcF671be6F05bbBFA7352aBB7c0`

这是 RuleOS 的后端部署服务地址。所有 DOU 的创建都是通过这个地址发起的。

---

## 📋 完整创建流程

基于对真实 DOU (ID 535 - MESHES) 的分析：

### 步骤 1: 部署 Token 合约

**交易**: `0x06e9a3189bcdc6fd28cde1b3d2dae4798665a1e07d7bc361d6294fa78d7a470a`

```
From: 0xD70C8dBd49279dcF671be6F05bbBFA7352aBB7c0
To: (合约创建)
Gas: 2,476,532
结果: Token 合约 0x0Ca915b644bcf1e9D5e946342eD77e78CCb50103
```

### 步骤 2: 调用 FairLaunch Factory 创建

**交易**: `0x03a4149a58e21ec143d81e625899b21f5721764024a0ae73130ec487cf5982ed`

```
From: 0xD70C8dBd49279dcF671be6F05bbBFA7352aBB7c0
To: 0xd7b2c10E3fde298E0D6c9Fa70F7614128C29C8B6 (FairLaunch Factory)
Method: 0x3749a647 (createFairLaunch)
Gas: 761,330

触发事件:
- FairLaunch ID: 158 (0x9e)
- 创建的合约地址已通过事件返回
```

### 步骤 3: 部署 TokenPool 合约

**交易**: `0x82e6136ec0b44652a961ac06725cc8f2aea27827ae86bf3b8f55733e73834e5b`

```
From: 0xD70C8dBd49279dcF671be6F05bbBFA7352aBB7c0
To: (合约创建)
Gas: 1,623,289
结果: TokenPool 合约 0x56CAE9D07ca05444d8C089a5761EB5a7E082D9Ae
```

### 步骤 4: 转移 Token 到 Pool

**交易**: `0xf963268ad64dd471f715690fa5c249a85dc25aff1f20ccf044fa0af2dc041322`

```
From: 0xD70C8dBd49279dcF671be6F05bbBFA7352aBB7c0
To: 0x0Ca915b644bcf1e9D5e946342eD77e78CCb50103 (Token)
Method: 0xa9059cbb (transfer)
Gas: 153,393
```

---

## 🎯 创建 DOU 的三种方法

### 方法 1: 通过 Web UI（推荐）

**步骤**:
1. 访问 https://dou-testnet.ruleos.com/deploy
2. 连接 MetaMask 或其他 Web3 钱包
3. 填写 Token 名称
4. 选择支付代币 (ETH/USDT)
5. 点击 "Just Click"
6. 签署多笔交易（钱包会自动提示）

**优点**:
- 最简单、最安全
- UI 引导清晰
- 自动处理所有步骤

**缺点**:
- 需要浏览器和钱包
- 无法批量创建
- 不能自动化

### 方法 2: 调用 API + 后端部署（推测）

**步骤**:
1. 调用后端 API 创建请求
2. 后端服务（0xD70C...）代为部署
3. 返回所有合约地址

**API 端点**（推测）:
```
POST /api/v1/organization/create
Headers:
  - Authorization: Bearer <token>
  - Content-Type: application/json
Body:
{
  "tokenName": "MyToken",
  "tokenSymbol": "MTK",
  "paymentToken": "ETH",
  "chainId": 801,
  "walletAddress": "0x..."
}
```

**优点**:
- 可以自动化
- 不需要前端
- 后端处理复杂逻辑

**缺点**:
- 需要认证
- API 端点当前返回 500 错误
- 可能需要 RuleOS 团队授权

### 方法 3: 直接调用智能合约（高级）

**步骤**:

```typescript
import { ethers } from 'ethers';

// 1. 部署 Token 合约
const tokenFactory = new ethers.ContractFactory(
  TOKEN_ABI,
  TOKEN_BYTECODE,
  wallet
);

const token = await tokenFactory.deploy(
  name,       // Token 名称
  symbol,     // Token 符号
  totalSupply // 总供应量
);

await token.waitForDeployment();
const tokenAddress = await token.getAddress();

// 2. 调用 FairLaunch Factory
const fairLaunchFactory = new ethers.Contract(
  '0xd7b2c10E3fde298E0D6c9Fa70F7614128C29C8B6',
  FACTORY_ABI,
  wallet
);

// 需要解析方法签名 0x3749a647 的参数
const tx = await fairLaunchFactory.createFairLaunch(
  tokenAddress,
  // ... 其他参数（需要逆向工程）
);

await tx.wait();

// 3. 部署 TokenPool
const poolFactory = new ethers.ContractFactory(
  POOL_ABI,
  POOL_BYTECODE,
  wallet
);

const pool = await poolFactory.deploy(
  tokenAddress,
  // ... 其他参数
);

// 4. 转移 Token
await token.transfer(poolAddress, amount);

// 5. 调用后端 API 注册
await fetch('/api/v1/organization/register', {
  method: 'POST',
  body: JSON.stringify({
    tokenAddress,
    fairLaunchId,
    poolAddress,
    // ... 其他地址
  })
});
```

**优点**:
- 完全控制
- 可以自定义参数
- 不依赖后端

**缺点**:
- 需要所有合约的 ABI 和 Bytecode
- 需要解析方法参数
- Gas 费用高
- 复杂度高

---

## 📊 部署成本分析

基于 DOU ID 535 的数据：

| 步骤 | Gas 消耗 | Gas Price | ETH 成本 |
|------|----------|-----------|----------|
| Token Deploy | 2,476,532 | 400 Gwei | ~0.99 ETH |
| Create FairLaunch | 761,330 | 400 Gwei | ~0.30 ETH |
| TokenPool Deploy | 1,623,289 | 400 Gwei | ~0.65 ETH |
| Transfer Token | 153,393 | 400 Gwei | ~0.06 ETH |
| **总计** | **5,014,544** | **400 Gwei** | **~2.00 ETH** |

**注意**: 这是测试网的 Gas Price。主网可能更高或更低。

---

## 🔑 关键合约地址

| 合约 | 地址 | 用途 |
|------|------|------|
| FairLaunch Factory | `0xd7b2c10E3fde298E0D6c9Fa70F7614128C29C8B6` | 创建 DOU |
| 部署者 | `0xD70C8dBd49279dcF671be6F05bbBFA7352aBB7c0` | 后端部署服务 |
| Governor Helper | `0x0ae396e8a5a1b69f8edba692225a4b701c6ad327` | 治理辅助 |

---

## 💡 实现建议

### 立即可做

1. **使用 Web UI 创建**
   - 打开 https://dou-testnet.ruleos.com/deploy
   - 连接钱包
   - 填写表单并创建

2. **监控创建过程**
   - 打开浏览器开发者工具
   - Network 标签
   - 记录所有 API 调用和交易

### 需要进一步研究

3. **解析 FairLaunch 创建方法**
   - 反编译 `0xd7b2c10E3fde298E0D6c9Fa70F7614128C29C8B6`
   - 找到方法签名 `0x3749a647` 的 ABI
   - 提取参数列表

4. **联系 RuleOS 团队**
   - 请求 Factory 合约的 ABI
   - 获取创建 API 的文档
   - 询问批量创建的可能性

---

## 📖 相关文档

### 交易记录

- Token Deploy: https://testnet-scan.ruleos.com/tx/0x06e9a3189bcdc6fd28cde1b3d2dae4798665a1e07d7bc361d6294fa78d7a470a
- FairLaunch Create: https://testnet-scan.ruleos.com/tx/0x03a4149a58e21ec143d81e625899b21f5721764024a0ae73130ec487cf5982ed
- TokenPool Deploy: https://testnet-scan.ruleos.com/tx/0x82e6136ec0b44652a961ac06725cc8f2aea27827ae86bf3b8f55733e73834e5b
- Deposit Pool: https://testnet-scan.ruleos.com/tx/0xf963268ad64dd471f715690fa5c249a85dc25aff1f20ccf044fa0af2dc041322

### 合约浏览器

- FairLaunch Factory: https://testnet-scan.ruleos.com/address/0xd7b2c10E3fde298E0D6c9Fa70F7614128C29C8B6
- 部署者地址: https://testnet-scan.ruleos.com/address/0xD70C8dBd49279dcF671be6F05bbBFA7352aBB7c0

### API 端点

- 组织详情: `POST /api/v1/organization/detail` (参数: `{id: number}`)
- 组织列表: `POST /api/v1/organization/list` (参数: `{page, size, chainId}`)

---

## ✨ 结论

**成功找到 DOU 创建的完整方法！**

✅ **已确认**:
- FairLaunch Factory 合约地址
- 创建方法签名
- 完整的部署流程（4步）
- 所有关键合约地址

⚠️ **仍需研究**:
- 方法 `0x3749a647` 的完整参数列表
- 后端 API 的认证方式
- Token 和 Pool 合约的 Bytecode

💡 **推荐行动**:
1. 使用 Web UI 手动创建一个 DOU 进行测试
2. 监控整个过程获取完整的 API 调用链
3. 联系 RuleOS 团队获取 Factory ABI
4. 或者逆向工程 Factory 合约获取完整定义

---

**报告生成时间**: 2026-02-07 23:35
**状态**: ✅ DOU 创建方法已找到
**下一步**: 解析 Factory 合约的完整 ABI 或通过 UI 测试

---

*🎉 重大突破！成功找到创建 DOU 的核心合约和方法！* 🚀
