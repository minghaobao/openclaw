# RuleOS DOU 测试工具集

## 📦 工具清单

| 工具 | 功能 | 需要配置 | 执行时间 |
|------|------|----------|----------|
| `test-api-quick.ts` | API 快速测试 | ❌ | 5-10秒 |
| `test-full-flow.ts` | 完整流程测试 | ⚠️ 半自动 | 2-5分钟 |
| `test-e2e.ts` | 端到端测试 | ✅ | 1-3分钟 |
| `get-faucet.ts` | 水龙头获取 | ❌ | 即时 |
| `run-test.sh` | 测试运行脚本 | ✅ | 取决于测试 |

## 🎯 使用场景

### 场景 1: 快速验证 API

**需求**: 快速检查 API 是否可用

**工具**: `test-api-quick.ts`

**命令**:
```bash
pnpm exec tsx test-api-quick.ts
```

**特点**:
- ✅ 无需配置
- ✅ 秒级完成
- ✅ 只读操作
- ✅ 安全无风险

---

### 场景 2: 完整流程测试 (推荐)

**需求**: 从零开始完整测试所有功能

**工具**: `test-full-flow.ts` ⭐

**命令**:
```bash
pnpm exec tsx test-full-flow.ts
```

**特点**:
- ✅ 自动生成钱包
- ⚠️ 需要手动获取水龙头
- ✅ 自动执行所有测试
- ✅ 生成完整报告

**流程**:
```
启动 → 生成钱包 → 获取 ETH → 自动测试 → 生成报告
```

---

### 场景 3: 使用已有钱包测试

**需求**: 使用自己的钱包进行测试

**工具**: `test-e2e.ts`

**准备**:
```bash
cp .env.test.example .env.test
vim .env.test  # 填入私钥
```

**命令**:
```bash
./run-test.sh
# 或
pnpm exec tsx test-e2e.ts
```

**特点**:
- ✅ 使用指定钱包
- ✅ 可选择测试阶段
- ✅ 详细的日志输出

---

### 场景 4: 仅获取水龙头

**需求**: 只需要获取测试 ETH

**工具**: `get-faucet.ts`

**命令**:
```bash
# 自动检测钱包
pnpm exec tsx get-faucet.ts

# 指定地址
pnpm exec tsx get-faucet.ts 0x1234...
```

**特点**:
- ✅ 交互式界面
- ✅ 实时余额检查
- ✅ 多个水龙头地址

## 🔄 测试流程对比

### test-api-quick.ts - 快速测试

```
┌─────────────────────────────────────┐
│  test-api-quick.ts                  │
├─────────────────────────────────────┤
│  1. 查询 Token 列表                  │
│  2. 查询 Token 详情                  │
│  3. (可选) 查询 DOU 详情             │
│  4. 显示格式化结果                   │
└─────────────────────────────────────┘
     ↓
  ✅ 完成 (5-10秒)
```

### test-full-flow.ts - 完整流程

```
┌─────────────────────────────────────┐
│  test-full-flow.ts                  │
├─────────────────────────────────────┤
│  1. 生成/加载钱包                    │
│  2. 获取测试 ETH (水龙头)            │
│  3. 查询 Token 列表                  │
│  4. 购买 Token                       │
│  5. 解析 DOU 合约                    │
│  6. 创建 Quest 主题                  │
│  7. 提交想法                         │
│  8. 创建治理提案                     │
│  9. 投票                            │
│  10. 生成完整报告                   │
└─────────────────────────────────────┘
     ↓
  ✅ 完成 (2-5分钟)
  📊 详细报告
  💾 钱包保存
```

### test-e2e.ts - 端到端测试

```
┌─────────────────────────────────────┐
│  test-e2e.ts                        │
├─────────────────────────────────────┤
│  前置: 配置 .env.test               │
│  ↓                                  │
│  1. 初始化环境                       │
│  2. API 查询                        │
│  3. Token 交互                      │
│  4. (可选) Token 交易               │
│  5. DOU 合约解析                    │
│  6. (可选) Quest 测试               │
│  7. (可选) Governance 测试          │
│  8. 生成报告                        │
└─────────────────────────────────────┘
     ↓
  ✅ 完成 (1-3分钟)
  📊 详细报告
```

## 📝 选择指南

### 我应该用哪个工具?

#### 情况 1: 第一次使用

**推荐**: `test-full-flow.ts` ⭐

**原因**:
- 无需配置,一键启动
- 自动生成钱包
- 完整的流程体验
- 详细的步骤提示

**命令**:
```bash
pnpm exec tsx test-full-flow.ts
```

---

#### 情况 2: 只想快速验证

**推荐**: `test-api-quick.ts`

**原因**:
- 最快速度
- 无需任何配置
- 只读操作,安全

**命令**:
```bash
pnpm exec tsx test-api-quick.ts
```

---

#### 情况 3: 已有钱包,想完整测试

**推荐**: `test-e2e.ts` + `.env.test`

**原因**:
- 使用已有钱包
- 可选择测试阶段
- 最灵活的配置

**命令**:
```bash
cp .env.test.example .env.test
vim .env.test
./run-test.sh
```

---

#### 情况 4: 仅需要测试 ETH

**推荐**: `get-faucet.ts`

**原因**:
- 专门的水龙头工具
- 实时余额监控
- 友好的交互界面

**命令**:
```bash
pnpm exec tsx get-faucet.ts
```

## 🔧 配置文件说明

### .test-wallet.json

**自动生成** by `test-full-flow.ts`

```json
{
  "address": "0x1234567890abcdef1234567890abcdef12345678",
  "privateKey": "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
  "mnemonic": "word1 word2 word3 ... word12"
}
```

**用途**:
- 保存自动生成的测试钱包
- 下次运行自动加载
- 无需重新配置

**安全**:
- ✅ 已加入 `.gitignore`
- ✅ 仅用于测试网
- ⚠️ 不要用于主网

---

### .env.test

**手动创建** from `.env.test.example`

```bash
# 必需
WALLET_PRIVATE_KEY=0x...

# 可选
RPC_URL=https://dou-testnet.ruleos.com/rpc
TEST_DOU_CODE=BTL73HF
TEST_TOKEN_ADDRESS=0x...
```

**用途**:
- 配置已有钱包
- 指定测试参数
- 用于 `test-e2e.ts`

**安全**:
- ✅ 已加入 `.gitignore`
- ⚠️ 不要提交到 Git

## 🎬 实战示例

### 示例 1: 新手首次测试

```bash
# 1. 进入目录
cd /passinger/projects/ClawdBot/extensions/ruleos-dou

# 2. 直接运行完整流程
pnpm exec tsx test-full-flow.ts

# 3. 按提示获取水龙头 (如需要)

# 4. 等待测试完成

# 5. 查看报告
```

**预期结果**:
- ✅ 自动生成钱包
- ✅ 完成所有测试
- ✅ 生成详细报告
- 💾 钱包保存到 `.test-wallet.json`

---

### 示例 2: 快速验证环境

```bash
# 快速测试 API
pnpm exec tsx test-api-quick.ts
```

**预期结果**:
```
✅ 成功获取 9 个 Token
✅ Token 详情获取成功
✅ API 快速测试执行完毕!
```

---

### 示例 3: 使用已有钱包

```bash
# 1. 准备配置
cp .env.test.example .env.test
echo "WALLET_PRIVATE_KEY=0x你的私钥" >> .env.test

# 2. 获取水龙头 (如需要)
pnpm exec tsx get-faucet.ts

# 3. 运行测试
./run-test.sh
```

---

### 示例 4: 重复测试

```bash
# 使用已保存的钱包,再次运行
pnpm exec tsx test-full-flow.ts

# 会自动加载 .test-wallet.json
# 跳过钱包生成步骤
```

## 💡 高级技巧

### 技巧 1: 自定义测试流程

编辑 `test-full-flow.ts` 的 `main()` 函数:

```typescript
async function main() {
  // ... 初始化

  // 注释掉不需要的测试
  // await testTokenPurchase(state);  // 跳过购买
  // await testQuest(state);          // 跳过 Quest
  // await testGovernance(state);     // 跳过 Governance

  // 只运行需要的测试
  await findTestToken(state);
  generateReport(state);
}
```

---

### 技巧 2: 批量测试多个钱包

```bash
# 创建多个测试
for i in {1..5}; do
  rm .test-wallet.json  # 删除旧钱包
  pnpm exec tsx test-full-flow.ts
  mv .test-wallet.json wallet-$i.json  # 保存
done
```

---

### 技巧 3: 定时健康检查

```bash
# crontab
0 */6 * * * cd /path && pnpm exec tsx test-api-quick.ts >> test.log 2>&1
```

---

### 技巧 4: CI/CD 集成

```yaml
# .github/workflows/test.yml
- name: Run DOU Tests
  run: pnpm exec tsx test-api-quick.ts
```

## 📊 测试结果对比

| 工具 | Token 查询 | Token 交易 | Quest | Governance | 报告 |
|------|-----------|-----------|-------|-----------|------|
| test-api-quick.ts | ✅ | ❌ | ❌ | ❌ | 简单 |
| test-full-flow.ts | ✅ | ✅ | ✅ | ✅ | 详细 |
| test-e2e.ts | ✅ | ✅ | ✅ | ✅ | 详细 |
| get-faucet.ts | ❌ | ❌ | ❌ | ❌ | 无 |

## 🆘 故障排查

### 问题 1: tsx 命令找不到

**解决**:
```bash
# 安装 tsx
pnpm add -D tsx

# 或使用项目的 pnpm exec
pnpm exec tsx test-api-quick.ts
```

---

### 问题 2: 钱包文件损坏

**解决**:
```bash
# 删除并重新生成
rm .test-wallet.json
pnpm exec tsx test-full-flow.ts
```

---

### 问题 3: 水龙头无法获取

**解决**:
1. 尝试备用水龙头
2. 联系项目方
3. 使用已有余额的钱包

---

### 问题 4: 测试卡住不动

**解决**:
```bash
# Ctrl+C 终止
# 检查网络连接
ping dou-testnet.ruleos.com

# 重新运行
pnpm exec tsx test-full-flow.ts
```

## 📚 相关文档

- [完整流程指南](./FULL_FLOW_GUIDE.md)
- [快速入门](./QUICK_START.md)
- [测试指南](./TEST_GUIDE.md)
- [完整说明](./TEST_README.md)

---

**选择合适的工具,开始测试!** 🚀
