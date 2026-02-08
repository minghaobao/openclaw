# RuleOS DOU 测试程序完整指南

## 📦 已创建的测试文件

### 1. 核心测试程序

| 文件 | 描述 | 需要钱包 | 执行时间 |
|------|------|----------|----------|
| `test-api-quick.ts` | API 快速测试 | ❌ | 5-10秒 |
| `test-e2e.ts` | 端到端完整测试 | ✅ | 1-3分钟 |

### 2. 配置文件

| 文件 | 描述 |
|------|------|
| `.env.test.example` | 环境变量配置模板 |
| `.env.test` | 实际配置文件 (需要自己创建) |

### 3. 运行脚本

| 文件 | 描述 |
|------|------|
| `run-test.sh` | 完整测试运行脚本 (带交互确认) |

### 4. 文档

| 文件 | 描述 |
|------|------|
| `TEST_GUIDE.md` | 详细测试指南 |
| `QUICK_START.md` | 5分钟快速入门 |
| `TEST_README.md` | 本文档 |

## 🚀 快速开始

### 方案 A: API 快速测试 (推荐首次使用)

**无需任何配置,立即运行:**

```bash
pnpm exec tsx test-api-quick.ts
```

**测试内容:**
- ✅ 查询 Token 列表
- ✅ 查询 Token 详情
- ✅ 显示市场数据

**输出示例:**
```
╔════════════════════════════════════════════════════════════════════════╗
║              RuleOS DOU API 快速测试                                     ║
╚════════════════════════════════════════════════════════════════════════╝

✅ 成功获取 9 个 Token

序号    名称              符号          地址                持有者
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1     Doge            Doge         0xaEa5...          156
2     BTCP            BTCP         0x1234...          89
...

✅ API 快速测试执行完毕!
```

### 方案 B: 完整端到端测试

**步骤 1: 创建配置文件**

```bash
cp .env.test.example .env.test
```

**步骤 2: 编辑配置**

```bash
vim .env.test  # 或使用任何编辑器
```

填入以下内容:

```bash
# 必需: 你的钱包私钥
WALLET_PRIVATE_KEY=0x1234567890abcdef...

# 可选: 测试 DOU (如果有)
TEST_DOU_CODE=BTL73HF
TEST_TOKEN_ADDRESS=0xaEa5b19cF31a5C263e30E8413517af369eF610a7
```

**步骤 3: 运行测试**

```bash
./run-test.sh
```

或直接运行:

```bash
pnpm exec tsx test-e2e.ts
```

## 🎬 测试场景详解

### 场景: "AI 研究社区 DAO"

这是一个真实的 DAO 项目场景,包含:

#### 1. 组织信息
- **名称**: AI Research DAO
- **代号**: AIRD
- **使命**: 推动开源 AI 技术发展
- **定位**: 去中心化学术研究社区

#### 2. 研究竞赛
- **主题**: "大语言模型可解释性研究"
- **奖励**: 1000 AIRD Token
- **持续**: 7 天
- **模式**: Prize (所有参与者分奖)

#### 3. 研究方向 (随机选择一个提交)
```
1. 使用注意力机制可视化分析模型决策过程
2. 基于特征归因的模型解释方法研究
3. 对抗样本分析揭示模型脆弱性
```

#### 4. 治理提案
```
提案 #1: 升级 AI 研究社区治理规则

提案内容:
1. 将投票期限从 7 天缩短至 3 天,提高决策效率
2. 增加研究成果奖励池至 10,000 Token
3. 建立学术审查委员会,保证研究质量

提案理由:
当前治理流程较慢,影响社区发展速度。
同时需要更多资金激励优秀研究成果。
```

## 📊 测试覆盖范围

### test-api-quick.ts 测试内容

```
✅ API 查询
   ├─ Token 列表查询 (分页支持)
   ├─ Token 详情查询
   └─ DOU 详情查询 (可选)

📊 数据展示
   ├─ 格式化的表格输出
   ├─ 市场数据统计
   └─ 持有者信息
```

### test-e2e.ts 测试内容

```
✅ 初始化 (Phase 1)
   ├─ 配置创建
   ├─ API 客户端初始化
   ├─ 钱包连接
   └─ 余额查询

✅ API 查询 (Phase 2)
   ├─ Token 列表
   ├─ Token 详情
   └─ DOU 详情

✅ Token 交互 (Phase 3)
   ├─ Token 信息查询
   └─ 余额查询

🎯 Token 交易 (Phase 4 - 可选)
   ├─ 买入 Token
   ├─ 卖出 Token
   └─ 价格查询

🔍 合约解析 (Phase 5)
   ├─ Governance 合约地址
   ├─ Quest 合约地址
   └─ 其他合约地址

📝 Quest 测试 (Phase 6 - 需要 DOU)
   ├─ 创建研究主题
   ├─ 提交研究想法
   ├─ 查询主题信息
   └─ 领取奖励

🗳️ Governance 测试 (Phase 7 - 需要 DOU)
   ├─ 创建治理提案
   ├─ 对提案投票
   ├─ 查询投票结果
   ├─ 检查投票状态
   └─ 领取治理奖励

📊 测试报告 (Phase 8)
   ├─ 钱包信息总结
   ├─ 交易记录列表
   ├─ Gas 消耗统计
   └─ 区块链浏览器链接
```

## 🔧 高级配置

### 自定义测试参数

编辑 `test-e2e.ts` 中的 `TEST_CONFIG`:

```typescript
const TEST_CONFIG = {
  // RPC 配置
  rpcUrl: process.env.RPC_URL || 'https://dou-testnet.ruleos.com/rpc',
  chainId: 801,

  // 钱包私钥
  walletPrivateKey: process.env.WALLET_PRIVATE_KEY || '',

  // 项目信息 (可自定义)
  projectName: 'Your Project Name',
  projectSymbol: 'YOUR',
  projectDescription: 'Your project description...',

  // 测试 DOU (可选)
  testDouCode: process.env.TEST_DOU_CODE || '',
  testTokenAddress: process.env.TEST_TOKEN_ADDRESS || '',
};
```

### 选择测试阶段

在 `main()` 函数中启用/禁用特定阶段:

```typescript
async function main() {
  // 总是执行
  state = await initializeTest();
  await testApiQueries(state);
  await testTokenInteractions(state);

  // 可选: 交易测试 (需要 ETH)
  // await testTokenTrading(state);

  // DOU 相关测试
  await resolveDOUContracts(state);

  // 可选: Quest 和 Governance (需要 DOU 合约)
  // await testQuestManagement(state);
  // await testGovernance(state);

  // 总是执行
  generateReport(state);
}
```

### 环境变量

支持的环境变量:

```bash
# 必需
WALLET_PRIVATE_KEY=0x...         # 钱包私钥

# 可选
RPC_URL=https://...              # RPC 节点
TEST_DOU_CODE=BTL73HF            # DOU Code
TEST_TOKEN_ADDRESS=0x...         # Token 地址
TEST_MODE=read                   # read 或 full
```

## 💡 常见问题

### Q1: 测试失败,提示"缺少 WALLET_PRIVATE_KEY"

**解决方案:**
- 创建 `.env.test` 文件
- 添加 `WALLET_PRIVATE_KEY=0x...`
- 或者运行 API 快速测试(不需要私钥)

### Q2: API 查询失败

**可能原因:**
1. 网络连接问题
2. API 服务暂时不可用
3. 请求参数格式变更

**排查步骤:**
```bash
# 检查网络
curl https://dou-testnet.ruleos.com/api/v1/organization/config

# 查看详细错误
pnpm exec tsx test-api-quick.ts 2>&1 | grep "Error"
```

### Q3: 交易失败,提示"余额不足"

**解决方案:**
1. 检查钱包 ETH 余额
2. 从水龙头获取测试 Token
3. 或跳过交易测试,仅运行查询测试

### Q4: 找不到 DOU 合约地址

**可能原因:**
1. DOU Code 不正确
2. 该 DOU 未配置合约
3. API 返回格式变化

**解决方案:**
```bash
# 1. 验证 DOU Code
export TEST_DOU_CODE=BTL73HF
pnpm exec tsx test-api-quick.ts

# 2. 直接使用 Token 地址
export TEST_TOKEN_ADDRESS=0xaEa5b19cF31a5C263e30E8413517af369eF610a7
```

### Q5: Quest/Governance 测试被跳过

**原因:**
- 这些测试需要 DOU 合约地址
- 如果合约地址解析失败,会自动跳过

**解决方案:**
1. 设置正确的 `TEST_DOU_CODE`
2. 或提供 `TEST_TOKEN_ADDRESS`
3. 确保该 DOU 已配置 Governance/Quest 合约

## 📈 测试输出解读

### 成功输出示例

```bash
✅ 初始化测试环境
   钱包地址: 0x1234567890abcdef1234567890abcdef12345678
   ETH 余额: 0.5 ETH

✅ 成功获取 9 个 Token
   第一个 Token: Doge

✅ Token 信息获取成功
   名称: Doge Token
   符号: Doge
   总供应量: 1000000000

✅ DOU 合约地址解析成功
   Token: 0xaEa5...
   Governance: 0x9b86...
   Quest: 0xcC51...

✅ 研究主题创建成功!
   交易哈希: 0xabcd1234...
   Gas 消耗: 123456

✅ 投票成功!
   交易哈希: 0xefgh5678...

📊 测试报告
成功执行 4 笔交易:
1. Create Quest Theme - 0xabcd... - Gas: 123456
2. Submit Idea - 0xefgh... - Gas: 89012
3. Create Proposal - 0xijkl... - Gas: 145678
4. Vote on Proposal - 0xmnop... - Gas: 67890
```

### 错误输出示例

```bash
❌ Token 列表查询失败: Error: connect ETIMEDOUT
提示: 检查网络连接或 API 服务状态

⚠️ 跳过 Quest 测试 (DOU 未配置 Quest 合约)

❌ 买入失败: Error: 余额不足
提示: 确保钱包有足够的 ETH
```

## 🎯 下一步

测试成功后,你可以:

1. **使用 CLI 命令**
   ```bash
   pnpm openclaw dou token list
   pnpm openclaw dou quest create-prize --dou BTL73HF ...
   ```

2. **集成到 CI/CD**
   ```yaml
   - name: Run DOU Tests
     run: pnpm exec tsx test-api-quick.ts
   ```

3. **定时健康检查**
   ```bash
   # crontab
   0 */6 * * * cd /path && pnpm exec tsx test-api-quick.ts
   ```

4. **扩展测试场景**
   - 添加新的测试用例
   - 测试更多合约功能
   - 模拟不同的 DAO 场景

## 📚 相关资源

- [详细测试指南](./TEST_GUIDE.md) - 完整的测试文档
- [快速入门](./QUICK_START.md) - 5分钟入门指南
- [使用文档](./docs/USAGE.md) - CLI 命令使用
- [架构说明](./docs/ARCHITECTURE_UPDATE.md) - 技术架构
- [API 文档](./docs/API.md) - API 接口说明

## 🔒 安全提醒

⚠️ **重要安全事项:**

1. **私钥安全**
   - ❌ 永远不要提交 `.env.test` 到 Git
   - ✅ `.env.test` 已添加到 `.gitignore`
   - ✅ 仅在测试网使用测试私钥

2. **测试环境**
   - ✅ 所有测试仅在测试网运行
   - ❌ 不要在主网使用这些测试脚本
   - ✅ 测试 Token 无实际价值

3. **资金安全**
   - ✅ 仅使用测试网 ETH
   - ✅ 从官方水龙头获取
   - ❌ 不要发送真实资金到测试地址

---

**测试愉快! 如有问题,请查阅相关文档或联系团队。** 🚀
