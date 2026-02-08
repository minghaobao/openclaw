# RuleOS DOU 完整流程测试指南

## 🎯 概述

这是一个**全自动化**的端到端测试流程,从生成钱包到完成所有交易测试,无需任何手动配置。

### 测试流程

```
1. 生成测试钱包 (自动)
   ↓
2. 从水龙头获取 Gas (半自动)
   ↓
3. 查询 Token 列表 (自动)
   ↓
4. 买入 Token (自动)
   ↓
5. 解析 DOU 合约 (自动)
   ↓
6. 创建 Quest 主题 (自动)
   ↓
7. 提交研究想法 (自动)
   ↓
8. 创建治理提案 (自动)
   ↓
9. 投票表决 (自动)
   ↓
10. 生成完整报告 (自动)
```

## 🚀 快速开始

### 一键运行

```bash
cd /passinger/projects/ClawdBot/extensions/ruleos-dou
pnpm exec tsx test-full-flow.ts
```

### 首次运行流程

1. **自动生成钱包**
   - 程序会自动生成一个新的测试钱包
   - 钱包保存在 `.test-wallet.json` (已加入 .gitignore)
   - 显示地址、私钥和助记词

2. **获取测试 ETH**
   - 程序会尝试自动从水龙头获取 ETH
   - 如果自动获取失败,会显示手动领取指引
   - 按照提示访问水龙头网页领取
   - 按 Enter 继续测试

3. **自动执行测试**
   - 查询 Token 列表
   - 购买 Token
   - 创建 Quest 主题
   - 提交想法
   - 创建治理提案
   - 投票
   - 生成报告

## 📋 详细步骤

### Step 1: 钱包设置 🔑

**自动生成新钱包:**

```
▶ Step 1: 生成新钱包
  ✅ 新钱包生成成功
     地址: 0x1234567890abcdef1234567890abcdef12345678
     私钥: 0x1234abcd...

  ⚠️  助记词 (请妥善保管):
     word1 word2 word3 word4 word5 word6 word7 word8 word9 word10 word11 word12

  ℹ️  钱包已保存到: .test-wallet.json
```

**或使用已有钱包:**

如果 `.test-wallet.json` 已存在,程序会自动加载:

```
▶ Step 1: 加载已有钱包
  ✅ 钱包加载成功
     地址: 0x1234567890abcdef1234567890abcdef12345678
```

### Step 2: 水龙头获取 ETH 💧

**检查余额:**

```
▶ Step 2: 检查当前余额
     当前余额: 0.0 ETH
```

**方法 A: 自动请求** (可能失败)

```
▶ Step 3: 请求水龙头发放 ETH
  ℹ️  水龙头地址: https://dou-testnet.ruleos.com/faucet
  ⏳ 正在请求水龙头 API...
```

**方法 B: 手动领取** (推荐)

如果自动请求失败,程序会显示详细指引:

```
╔════════════════════════════════════════════════════════════════════════╗
║                        手动领取指引                                      ║
╚════════════════════════════════════════════════════════════════════════╝

请按以下步骤手动从水龙头领取测试 ETH:

1. 访问水龙头网页:
   https://dou-testnet.ruleos.com/faucet

2. 输入钱包地址:
   0x1234567890abcdef1234567890abcdef12345678

3. 点击领取按钮

4. 等待交易确认 (约 10-15 秒)

5. 确认后按 Enter 继续...
```

**使用辅助工具:**

```bash
# 使用专门的水龙头获取工具
pnpm exec tsx get-faucet.ts

# 或指定地址
pnpm exec tsx get-faucet.ts 0x1234...
```

### Step 3: 查找测试 Token 🔍

```
▶ Step 4: 查询 Token 列表
  ✅ 找到 20 个 Token

     可用 Token:
     1. Doge (Doge)
        地址: 0xaEa5b19cF31a5C263e30E8413517af369eF610a7
     2. BTCP (BTCP)
        地址: 0x1234567890abcdef1234567890abcdef12345678
     ...

  ℹ️  选择 Token: Doge (Doge)
     地址: 0xaEa5b19cF31a5C263e30E8413517af369eF610a7
```

### Step 4: 购买 Token 🛒

```
▶ Step 5: 查询 Token 信息
  ✅ Token 信息:
     名称: Doge
     符号: Doge
     总供应量: 1000000000.0

▶ Step 6: 买入少量 Token
  ℹ️  购买数量: 10 Token
     最大支付: 0.05 ETH

  ⏳ 正在执行购买交易...
  ✅ 购买成功!
     交易哈希: 0xabcd1234...
     Gas 消耗: 123456

▶ Step 7: 查询购买后余额
     Token 余额: 10.0
```

### Step 5: 设置 DOU 合约 🔧

```
▶ Step 8: 解析 DOU 合约地址
  ℹ️  使用 Token: 0xaEa5b19cF31a5C263e30E8413517af369eF610a7

  ✅ DOU 合约解析成功
     Token: 0xaEa5...
     Governance: 0x9b86...
     Quest: 0xcC51...
```

### Step 6: 测试 Quest 📝

```
▶ Step 9: 创建研究竞赛主题
  ℹ️  主题: "大语言模型安全性研究"
     主题 ID: ai-llm-research-1707331234567
     奖励: 500 Token
     持续: 7 天

  ⏳ 正在创建主题...
  ✅ 主题创建成功!
     交易哈希: 0xefgh5678...

▶ Step 10: 提交研究想法
  ℹ️  想法: "基于对抗训练的大模型安全防护机制研究"

  ⏳ 正在提交想法...
  ✅ 想法提交成功!
     交易哈希: 0xijkl9012...
```

### Step 7: 测试 Governance 🗳️

```
▶ Step 11: 创建治理提案
  ℹ️  提案摘要:
     提案 #1707331234567: 提升 AI 研究社区激励机制

     提案内容:
     1. 增加优秀研究成果奖励至 2000 Token
     2. 设立月度最佳研究者奖励
     ...

  ⏳ 正在创建提案...
  ✅ 提案创建成功!
     交易哈希: 0xmnop3456...

▶ Step 12: 对提案投票
  ℹ️  投票: 赞成 (1)
  ℹ️  理由: 支持提升研究激励

  ⏳ 正在投票...
  ✅ 投票成功!
     交易哈希: 0xqrst7890...

▶ Step 13: 查询投票结果
     赞成票: 10.0
     反对票: 0.0
     弃权票: 0.0
```

### Step 8: 生成报告 📊

```
╔════════════════════════════════════════════════════════════════════════╗
║                           测试报告                                       ║
╚════════════════════════════════════════════════════════════════════════╝

🔑 钱包信息:
   地址: 0x1234567890abcdef1234567890abcdef12345678
   余额: 0.45 ETH

🪙 测试 Token:
   地址: 0xaEa5b19cF31a5C263e30E8413517af369eF610a7

📜 DOU 合约:
   Token: 0xaEa5...
   Governance: 0x9b86...
   Quest: 0xcC51...

📋 交易记录:

  1. 购买 Token
     哈希: 0xabcd1234...
     Gas: 123456
     时间: 2025-02-07 20:30:45

  2. 创建 Quest 主题
     哈希: 0xefgh5678...
     Gas: 234567
     时间: 2025-02-07 20:31:12

  3. 提交研究想法
     哈希: 0xijkl9012...
     Gas: 89012
     时间: 2025-02-07 20:31:45

  4. 创建治理提案
     哈希: 0xmnop3456...
     Gas: 145678
     时间: 2025-02-07 20:32:23

  5. 治理提案投票
     哈希: 0xqrst7890...
     Gas: 67890
     时间: 2025-02-07 20:32:56

  总 Gas 消耗: 660603

📝 创建的 Quest:
   主题 ID: ai-llm-research-1707331234567

🗳️  创建的提案:
   提案 ID: 1

🔗 区块链浏览器:
  ℹ️  https://testnet-scan.ruleos.com

╔════════════════════════════════════════════════════════════════════════╗
║                          测试完成                                        ║
╚════════════════════════════════════════════════════════════════════════╝
  ✅ 完整流程测试执行完毕!

钱包已保存到: .test-wallet.json
下次运行将使用相同钱包
```

## 🔧 高级用法

### 使用指定钱包

如果想使用自己的钱包,可以手动创建 `.test-wallet.json`:

```json
{
  "address": "0x你的地址",
  "privateKey": "0x你的私钥",
  "mnemonic": "你的助记词 (可选)"
}
```

### 重置测试

删除钱包文件,重新开始:

```bash
rm .test-wallet.json
pnpm exec tsx test-full-flow.ts
```

### 仅获取水龙头

使用专门的水龙头工具:

```bash
# 自动检测钱包
pnpm exec tsx get-faucet.ts

# 指定地址
pnpm exec tsx get-faucet.ts 0x1234...
```

### 检查余额

```bash
# 使用 ethers.js 检查
npx ethers-cli balance 0x你的地址 --rpc https://dou-testnet.ruleos.com/rpc
```

## 💡 常见问题

### Q1: 水龙头获取失败怎么办?

**解决方案:**
1. 尝试使用 `get-faucet.ts` 工具
2. 访问备用水龙头地址
3. 联系项目方获取测试 ETH
4. 在社区频道请求

### Q2: 交易失败,提示 Gas 不足

**原因:**
- 钱包 ETH 余额不足

**解决方案:**
```bash
# 重新获取水龙头
pnpm exec tsx get-faucet.ts
```

### Q3: Token 购买失败

**可能原因:**
1. Token 价格波动
2. ETH 余额不足
3. 滑点设置过低

**解决方案:**
- 增加 `maxEth` 参数
- 确保余额充足

### Q4: DOU 合约解析失败

**可能原因:**
1. Token 地址无效
2. 该 DOU 未配置合约
3. API 服务不可用

**解决方案:**
- 选择其他 Token
- 检查 API 连接
- 查看错误日志

### Q5: Quest/Governance 被跳过

**原因:**
- DOU 未配置相应的合约

**解决方案:**
- 选择已配置合约的 DOU
- 或跳过这些测试,专注于 Token 交易

## 🔒 安全注意事项

### ⚠️ 重要提醒

1. **测试网专用**
   - 仅在测试网使用
   - 不要用于主网
   - 测试 Token 无实际价值

2. **私钥安全**
   - `.test-wallet.json` 已加入 `.gitignore`
   - 不要提交到 Git
   - 仅使用测试钱包

3. **助记词保管**
   - 首次运行时会显示助记词
   - 请记录并妥善保管
   - 丢失后无法恢复

4. **余额检查**
   - 测试前确保余额充足
   - 每笔交易消耗少量 Gas
   - 预留至少 0.1 ETH

## 📈 测试覆盖

### 功能测试

- ✅ 钱包生成和管理
- ✅ 水龙头 ETH 获取
- ✅ Token 列表查询
- ✅ Token 详情查询
- ✅ Token 购买交易
- ✅ DOU 合约解析
- ✅ Quest 主题创建
- ✅ Quest 想法提交
- ✅ Governance 提案创建
- ✅ Governance 投票
- ✅ 投票结果查询

### 合约交互

- ✅ ERC20 Token 查询
- ✅ Bonding Curve 交易
- ✅ Quest 合约调用
- ✅ Governance 合约调用
- ✅ MultiCall 批量查询

### 数据记录

- ✅ 所有交易哈希
- ✅ Gas 消耗统计
- ✅ 交易时间戳
- ✅ 完整测试报告

## 🎯 下一步

测试成功后,你可以:

1. **查看区块链浏览器**
   ```
   https://testnet-scan.ruleos.com
   ```

2. **使用 CLI 命令**
   ```bash
   pnpm openclaw dou token list
   pnpm openclaw dou quest create-prize --dou BTL73HF ...
   ```

3. **继续测试其他功能**
   - 更多 Token 交易
   - 复杂的治理提案
   - 不同模式的 Quest

4. **集成到应用**
   - 使用相同的钱包
   - 调用相同的合约
   - 实现自定义逻辑

## 📚 相关文档

- [快速入门](./QUICK_START.md)
- [测试指南](./TEST_GUIDE.md)
- [完整说明](./TEST_README.md)
- [使用文档](./docs/USAGE.md)

## 🆘 获取帮助

### 文档资源

- 项目文档: `docs/` 目录
- 架构说明: `docs/ARCHITECTURE_UPDATE.md`
- API 文档: `docs/API.md`

### 社区支持

- GitHub Issues
- 项目 Discord/Telegram
- 开发者论坛

---

**准备好了吗?立即开始测试!** 🚀

```bash
pnpm exec tsx test-full-flow.ts
```
