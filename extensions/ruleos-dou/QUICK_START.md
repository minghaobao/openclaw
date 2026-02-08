# RuleOS DOU 快速入门

## 🎯 5 分钟快速测试

### 方式 1: API 快速测试 (无需钱包)

最快的测试方式,无需配置钱包私钥:

```bash
# 直接运行 API 测试
tsx test-api-quick.ts

# 或使用 ts-node
ts-node test-api-quick.ts

# 或使用 node
node --loader jiti test-api-quick.ts
```

这个测试会:
- ✅ 查询 Token 列表 (前 10 个)
- ✅ 查询第一个 Token 的详细信息
- ✅ 显示市场数据、持有者信息等
- ⏱️ 约 5-10 秒完成

**示例输出:**
```
╔════════════════════════════════════════════════════════════════════════╗
║              RuleOS DOU API 快速测试                                     ║
╚════════════════════════════════════════════════════════════════════════╝

📡 测试 1: 查询 Token 列表
✅ 成功获取 10 个 Token

序号   名称                      符号         地址                                          持有者
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1      AI Research DAO Token    AIRD        0xaEa5b19cF31a5C263e30E8413517af369eF610a7    156
2      Blockchain Tech Lab      BTL         0x1234567890abcdef1234567890abcdef12345678    89
...

📈 测试 2: 查询 Token 详情
✅ Token 详情获取成功

📋 基本信息:
   名称: AI Research DAO Token
   符号: AIRD
   ...
```

### 方式 2: 完整端到端测试 (需要钱包)

包含交易测试,需要配置钱包:

```bash
# 1. 复制配置模板
cp .env.test.example .env.test

# 2. 编辑配置,填入钱包私钥
vim .env.test  # 或使用任何编辑器

# 3. 运行测试
./run-test.sh
```

这个测试会:
- ✅ 所有 API 查询功能
- ✅ 钱包余额查询
- ✅ Token 信息查询
- 🎯 Token 交易 (可选)
- 🎯 Quest 竞赛系统 (需要 DOU)
- 🎯 Governance 治理系统 (需要 DOU)
- ⏱️ 约 1-3 分钟完成

## 📚 测试程序说明

### test-api-quick.ts - API 快速测试

**优点:**
- ⚡ 快速,5-10 秒完成
- 🔓 无需钱包配置
- ✅ 安全,仅查询
- 📊 直观的表格输出

**缺点:**
- ❌ 无法测试交易功能
- ❌ 无法测试 Quest/Governance

**适用场景:**
- 快速验证 API 可用性
- 检查 Token 数据
- 演示基础功能
- CI/CD 健康检查

### test-e2e.ts - 端到端完整测试

**优点:**
- ✅ 测试所有功能
- ✅ 真实交易模拟
- ✅ 完整的测试报告
- ✅ 可自定义场景

**缺点:**
- ⏳ 需要时间 (1-3 分钟)
- 🔑 需要配置钱包
- 💰 需要测试网 Token
- ⚠️ 会消耗 Gas 费用

**适用场景:**
- 完整功能验证
- 集成测试
- 开发调试
- 真实场景模拟

## 🎬 测试场景: AI 研究社区 DAO

两个测试程序都基于真实的场景设计:

**背景:**
- 组织名称: AI Research DAO
- Token 符号: AIRD
- 使命: 推动开源 AI 技术发展

**研究主题:**
- 主题: "大语言模型可解释性研究"
- 奖励: 1000 AIRD Token
- 持续: 7 天
- 模式: Prize (所有参与者分奖)

**研究方向 (随机选择):**
1. 使用注意力机制可视化分析模型决策过程
2. 基于特征归因的模型解释方法研究
3. 对抗样本分析揭示模型脆弱性

**治理提案:**
- 标题: "升级 AI 研究社区治理规则"
- 内容: 缩短投票期、增加奖励池、建立审查委员会
- 目标: 提高决策效率,激励优秀研究

## 🔧 环境配置

### .env.test 配置说明

```bash
# 必需 (完整测试)
WALLET_PRIVATE_KEY=0x1234567890abcdef...  # 你的钱包私钥

# 可选
RPC_URL=https://dou-testnet.ruleos.com/rpc  # RPC 节点
TEST_DOU_CODE=BTL73HF                        # 测试用的 DOU Code
TEST_TOKEN_ADDRESS=0xaEa5b19...              # 测试用的 Token 地址
TEST_MODE=read                               # read 或 full
```

### 获取测试资源

1. **测试网 ETH:**
   - 从水龙头获取
   - 或联系团队

2. **DOU Code:**
   - 访问 https://dou-testnet.ruleos.com
   - 创建或查看已有 DOU
   - 记录 Code (如 BTL73HF)

3. **Token 地址:**
   - API 会自动获取
   - 或手动指定

## 📊 测试输出对比

### API 快速测试输出

```
✅ 成功获取 10 个 Token

序号   名称              符号      地址                持有者
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1      AIRD Token       AIRD     0xaEa5...          156
2      BTL Token        BTL      0x1234...          89

✅ Token 详情获取成功
   名称: AIRD Token
   市值: 2,500,000
   持有者: 156
```

### 完整测试输出

```
🚀 初始化测试环境
✅ 钱包地址: 0x1234...
✅ ETH 余额: 0.5 ETH

📡 测试 API 查询
✅ 成功获取 5 个 Token

💰 测试 Token 交互
✅ Token 信息获取成功

🔍 解析 DOU 合约地址
✅ 成功解析 DOU 合约:
   Token: 0xaEa5...
   Governance: 0x9b86...
   Quest: 0xcC51...

📝 测试 Quest 竞赛系统
✅ 研究主题创建成功!
   交易哈希: 0xabcd...
✅ 想法提交成功!

🗳️ 测试治理投票系统
✅ 提案创建成功!
✅ 投票成功!
📊 投票结果:
   赞成票: 1000
   反对票: 0

📊 测试报告
成功执行 4 笔交易:
1. Create Quest Theme
   哈希: 0xabcd...
   Gas: 123456
...

✨ 测试完成!
```

## 💡 使用建议

### 开发流程

1. **首次使用:** 运行 `test-api-quick.ts` 验证环境
2. **配置钱包:** 创建 `.env.test`,填入私钥
3. **只读测试:** `TEST_MODE=read ./run-test.sh`
4. **完整测试:** `TEST_MODE=full ./run-test.sh`
5. **实际使用:** 使用 CLI 命令操作

### 调试建议

1. **API 错误:**
   - 检查网络连接
   - 验证 API 端点
   - 查看返回的错误信息

2. **交易失败:**
   - 检查钱包余额
   - 确认 Gas 价格
   - 查看合约事件日志

3. **合约解析失败:**
   - 验证 DOU Code 正确
   - 检查 Token 地址有效
   - 确认 API 响应格式

## 🎓 进阶用法

### 自定义测试场景

编辑 `test-e2e.ts`:

```typescript
const TEST_CONFIG = {
  projectName: 'Your Project',
  projectSymbol: 'YOUR',
  // ... 其他配置
};
```

### 集成到 CI/CD

```yaml
# .github/workflows/test.yml
- name: Run API Tests
  run: tsx test-api-quick.ts
```

### 定时健康检查

```bash
# crontab
0 */6 * * * cd /path/to/project && tsx test-api-quick.ts >> test.log 2>&1
```

## 📖 相关文档

- [详细测试指南](./TEST_GUIDE.md)
- [使用文档](./docs/USAGE.md)
- [架构说明](./docs/ARCHITECTURE_UPDATE.md)

---

**祝测试愉快! 🚀**
