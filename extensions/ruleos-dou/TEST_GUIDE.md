# RuleOS DOU 端到端测试指南

## 概述

这是一个完整的端到端测试程序,模拟真实的 DOU 项目场景 - "AI 研究社区 DAO"。

测试涵盖了 RuleOS DOU 平台的所有核心功能:
- ✅ API 查询 (Token 列表、DOU 详情等)
- ✅ 钱包管理和余额查询
- ✅ Token 信息查询
- ✅ Token 交易 (买入/卖出)
- ✅ Quest 竞赛系统 (创建主题、提交想法、领取奖励)
- ✅ Governance 治理系统 (创建提案、投票、查询结果)

## 测试场景: AI 研究社区 DAO

模拟一个专注于人工智能研究的去中心化学术社区:

1. **Token**: AIRD (AI Research DAO Token)
2. **研究主题**: "大语言模型可解释性研究"
   - 奖励: 1000 Token
   - 持续时间: 7 天
   - 模式: Prize (所有参与者分奖)

3. **研究想法** (随机选择):
   - "使用注意力机制可视化分析模型决策过程"
   - "基于特征归因的模型解释方法研究"
   - "对抗样本分析揭示模型脆弱性"

4. **治理提案**: "升级 AI 研究社区治理规则"
   - 缩短投票期限 7天 → 3天
   - 增加研究奖励池至 10,000 Token
   - 建立学术审查委员会

## 准备工作

### 1. 配置环境

复制环境变量示例文件:

```bash
cp .env.test.example .env.test
```

编辑 `.env.test`,填入实际值:

```bash
# 必需: 你的钱包私钥
WALLET_PRIVATE_KEY=0x1234567890abcdef...

# RPC 节点 (默认值通常可用)
RPC_URL=https://dou-testnet.ruleos.com/rpc

# 可选: 如果已有测试 DOU,可以指定
TEST_DOU_CODE=BTL73HF
TEST_TOKEN_ADDRESS=0xaEa5b19cF31a5C263e30E8413517af369eF610a7

# 测试模式
TEST_MODE=read  # read: 仅查询, full: 包括交易
```

### 2. 获取测试网 Token

你的钱包需要一些测试网 ETH 来支付 Gas 费用:

1. 访问 RuleOS 测试网水龙头 (如果有)
2. 或联系团队获取测试 Token

**建议余额**: 至少 0.1 ETH

### 3. 准备测试 DOU (可选)

如果你已经在 RuleOS DOU 平台上创建了 DOU 组织:

1. 访问 https://dou-testnet.ruleos.com
2. 创建 DOU 或使用已有 DOU
3. 记录 DOU Code 和 Token 地址
4. 在 `.env.test` 中设置这些值

如果没有现成的 DOU,测试程序会使用平台上已有的 Token 进行测试。

## 运行测试

### 方法 1: 使用运行脚本 (推荐)

```bash
./run-test.sh
```

脚本会:
1. 检查 `.env.test` 是否存在
2. 加载环境变量
3. 显示配置信息
4. 询问确认
5. 执行测试
6. 显示结果

### 方法 2: 直接运行

```bash
# 加载环境变量
export $(cat .env.test | grep -v '^#' | xargs)

# 运行测试 (选择一种方式)
tsx test-e2e.ts           # 使用 tsx (推荐)
ts-node test-e2e.ts       # 使用 ts-node
node --loader jiti test-e2e.ts  # 使用 jiti
```

## 测试流程

测试程序会按以下顺序执行:

### Phase 1: 初始化 🚀
- ✅ 创建配置
- ✅ 初始化 API 客户端
- ✅ 连接钱包
- ✅ 查询余额

### Phase 2: API 查询 📡
- ✅ 查询 Token 列表
- ✅ 查询 Token 详情
- ✅ 查询 DOU 详情 (如果配置了 DOU Code)

### Phase 3: Token 交互 💰
- ✅ 查询 Token 信息 (名称、符号、总供应量)
- ✅ 查询当前持有余额

### Phase 4: Token 交易 🛒 (可选)
- ⚠️ 买入少量 Token (需要真实 ETH)
- ⚠️ 查询买入后余额

### Phase 5: DOU 合约解析 🔍
- ✅ 解析 Governance 合约地址
- ✅ 解析 Quest 合约地址
- ✅ 解析其他合约地址

### Phase 6: Quest 竞赛 📝 (需要 DOU 合约)
- 🎯 创建研究主题 "大语言模型可解释性研究"
- 🎯 提交研究想法
- 🎯 查询主题信息
- 🎯 (可选) 领取奖励

### Phase 7: Governance 治理 🗳️ (需要 DOU 合约)
- 📋 创建治理提案
- 🗳️ 对提案投票 (赞成)
- 📊 查询投票结果
- ✅ 检查投票状态
- 🎁 (可选) 领取治理奖励

### Phase 8: 生成报告 📊
- 📝 总结测试结果
- 📈 显示交易记录
- 🔗 提供区块链浏览器链接

## 测试输出示例

```
╔════════════════════════════════════════════════════════════════════════╗
║                                                                        ║
║              RuleOS DOU 端到端测试程序                                  ║
║              测试场景: AI 研究社区 DAO                                   ║
║                                                                        ║
╚════════════════════════════════════════════════════════════════════════╝

================================================================================
  🚀 初始化测试环境
================================================================================

--- Step 1: 创建配置 ---
✅ 配置创建成功

--- Step 2: 创建 API 客户端 ---
✅ API 客户端创建成功

--- Step 3: 创建钱包提供者 ---
   钱包地址: 0x1234567890abcdef1234567890abcdef12345678

--- Step 4: 查询钱包余额 ---
   ETH 余额: 0.5 ETH

================================================================================
  📡 测试 API 查询功能
================================================================================

--- Step 1: 查询 Token 列表 ---
✅ 成功获取 5 个 Token
   第一个 Token: AIRD
ℹ️  使用 Token 地址: 0xaEa5b19cF31a5C263e30E8413517af369eF610a7

--- Step 2: 查询 Token 详情 ---
✅ Token 详情获取成功
   名称: AI Research DAO Token
   符号: AIRD
   持有者: 156
   市值: 2,500,000

...

================================================================================
  ✨ 测试完成
================================================================================

✅ RuleOS DOU 端到端测试执行完毕!

提示: 查看区块链浏览器验证交易结果
浏览器: https://testnet-scan.ruleos.com
```

## 自定义测试

你可以编辑 `test-e2e.ts` 来自定义测试:

### 1. 修改测试数据

```typescript
const TEST_CONFIG = {
  // 修改项目信息
  projectName: 'Your Project Name',
  projectSymbol: 'YOUR',
  projectDescription: 'Your description...',

  // 修改测试 DOU
  testDouCode: 'YOUR_DOU_CODE',
  testTokenAddress: '0xYourTokenAddress',
};
```

### 2. 启用/禁用测试阶段

在 `main()` 函数中注释/取消注释相应的测试:

```typescript
async function main() {
  state = await initializeTest();

  await testApiQueries(state);           // ✅ 总是执行
  await testTokenInteractions(state);    // ✅ 总是执行

  // await testTokenTrading(state);      // ⚠️ 需要真实资金,默认禁用

  await resolveDOUContracts(state);      // ✅ 如果有 DOU 则执行

  // await testQuestManagement(state);   // 🎯 需要 DOU 合约,默认禁用
  // await testGovernance(state);        // 🎯 需要 DOU 合约,默认禁用

  generateReport(state);                 // ✅ 总是执行
}
```

### 3. 添加新的测试用例

```typescript
async function testMyFeature(state: TestState) {
  logger.section('🎯 测试我的功能');

  // 你的测试代码

  logger.success('测试完成!');
}
```

## 注意事项

### ⚠️ 安全警告

- **永远不要**将包含真实私钥的 `.env.test` 提交到 Git
- `.env.test` 已添加到 `.gitignore`
- 仅在测试网使用,不要用于主网

### 💡 提示

1. **首次运行**: 建议先使用 `TEST_MODE=read` 模式,仅执行查询测试
2. **交易测试**: 确保钱包有足够余额再启用交易测试
3. **Gas 费用**: 每笔交易会消耗少量 ETH 作为 Gas
4. **失败处理**: 如果某个步骤失败,测试会继续执行其他步骤
5. **日志查看**: 所有交易哈希都会输出,可在区块链浏览器查看详情

### 🐛 故障排查

**问题: "缺少 WALLET_PRIVATE_KEY"**
- 确保 `.env.test` 文件存在且包含 `WALLET_PRIVATE_KEY`

**问题: "余额不足"**
- 检查钱包 ETH 余额是否足够
- 从水龙头获取测试 Token

**问题: "无法解析 DOU 合约地址"**
- 确认 DOU Code 或 Token 地址正确
- 检查 API 服务是否可用
- 尝试使用已知的测试 DOU

**问题: "Quest/Governance 测试失败"**
- 确认 DOU 已配置相应的合约
- 检查钱包是否持有足够的 Token
- 某些操作可能需要满足特定条件 (如提案门槛)

## 测试报告

测试完成后会生成详细报告,包括:

- 📍 钱包地址和余额
- 🪙 测试使用的 Token 信息
- 📜 DOU 合约地址
- 📊 执行的交易列表 (包括哈希和 Gas 消耗)
- 🎯 创建的研究主题 ID
- 📋 创建的治理提案 ID

## 下一步

测试成功后,你可以:

1. 使用 CLI 命令进行实际操作
2. 集成到自动化工作流
3. 扩展测试用例覆盖更多场景
4. 连接到主网进行生产环境测试

## 相关文档

- [使用指南](./docs/USAGE.md)
- [架构说明](./docs/ARCHITECTURE_UPDATE.md)
- [合约地址获取](./docs/CONTRACT_ADDRESSES.md)
- [API 文档](./docs/API.md)

---

**Happy Testing! 🚀**
