# Chat 命令快速参考

## 🎯 最常用的 5 个命令

```
1️⃣  "查询钱包信息"
    → 显示地址、余额、区块号

2️⃣  "申请测试币"
    → 自动从龙头获取 ETH

3️⃣  "创建 DOU 项目，名称是 XXX，符号是 YYY"
    → 完整的 DOU 创建流程

4️⃣  "列出 DOU 项目"
    → 显示平台上所有项目

5️⃣  "查询 Token XXX 的详情"
    → 显示价格、市值、24h 涨跌等
```

---

## 📱 对话示例

### 快速开始

```
用户: 帮我查询钱包
助手: [调用工具显示余额和地址]

用户: 给我申请点测试币
助手: [自动申请，显示新余额]

用户: 现在创建一个叫 MyDAO 的项目，符号 DAO
助手: [创建 DOU，等待完成，显示成功消息]
```

### 详细操作

```
用户: 我想创建一个 DOU，先检查下钱包
→ 查询钱包信息

用户: 需要测试币吗？
→ 申请龙头

用户: 好，现在创建，项目叫 GameFi，符号 GF，用 5 ETH
→ 创建 DOU 项目

用户: 创建后看看有没有这个项目
→ 列出 DOU 项目

用户: 查询一下这个项目的 Token 信息
→ 查询 Token 详情
```

---

## 🛠️ 所有 13 个工具

### 查询类（8 个）
```
📋 "列出 DOU 项目"
   → ruleos_dou_list_projects

📋 "查询 DOU 详情"
   → ruleos_dou_get_info

📊 "列出 Token"
   → ruleos_dou_list_tokens

📊 "查询 Token 详情"
   → ruleos_dou_get_token_detail

📊 "查询交易量"
   → ruleos_dou_get_token_volume

📊 "查询 DOU 的 Token"
   → ruleos_dou_list_dou_tokens

📈 "查询 K 线"
   → ruleos_dou_get_kline_history

⚙️ "查询组织配置"
   → ruleos_dou_get_organization_config
```

### 操作类（5 个）✨
```
💼 "查询钱包信息"
   → ruleos_dou_wallet_info

💼 "列出钱包"
   → ruleos_dou_wallet_list

💰 "查询余额"
   → ruleos_dou_wallet_balance

🚰 "申请测试币"
   → ruleos_dou_request_faucet

🚀 "创建 DOU 项目"
   → ruleos_dou_create_project
```

---

## ⚡ 快速操作流

### 场景 1: 创建项目
```
Step 1: "查询钱包信息"
Step 2: "需要测试币吗？" 或 "申请测试币"
Step 3: "创建 DOU，名称是 XXX，符号是 YYY"
```

### 场景 2: 查询项目
```
Step 1: "列出 DOU 项目"
Step 2: "查询 defi_dao 的详情"
Step 3: "查询 DOU 的 Token"
```

### 场景 3: 分析 Token
```
Step 1: "列出 Token"
Step 2: "查询 Token 0x1234...5678 的详情"
Step 3: "查询交易量" 或 "查询 K 线"
```

---

## 💡 智能提示

### 参数自动填充
```
❌ "申请测试币给 0x1234...5678"
✅ 助手自动检测地址参数

❌ "创建 DOU，要 5 ETH"
✅ 助手自动设置金额为 5 ETH
```

### 链式调用
```
"先列出项目，再查询第一个项目的 Token，最后显示 Token 详情"
→ 助手依次调用多个工具
```

### 自然语言理解
```
"我的钱包里还有多少 ETH？"
→ 调用 ruleos_dou_wallet_balance

"给我申请点测试币"
→ 调用 ruleos_dou_request_faucet

"帮我快速启动一个项目"
→ 调用 wallet_info + request_faucet + create_project
```

---

## 📌 关键数字

| 项目 | 数值 |
|------|------|
| 总工具数 | 13 个 |
| 查询工具 | 8 个 |
| 操作工具 | 5 个 |
| 创建 DOU 默认金额 | 10 ETH |
| 龙头最小阈值 | 0.1 ETH |
| DOU 创建等待时间 | 1-10 分钟 |
| 龙头申请等待时间 | 1-3 分钟 |

---

## 🎓 最佳实践

### ✅ 做这些
```
✅ "创建一个叫 DeFi Protocol 的 DOU，符号 DFP"
✅ "查询 0x1234...5678 这个 Token 的信息"
✅ "帮我快速启动一个项目"
✅ "列出平台上所有项目"
```

### ❌ 不要做这些
```
❌ 指定工具名称（如 ruleos_dou_create_project）
❌ 过于复杂的组合查询（分步进行更清晰）
❌ 指定参数名称（如 name=XXX）
```

---

## 🔗 完整文档

- 📖 [Chat 命令完整指南](./CHAT_COMMANDS.md) - 所有工具的详细说明
- 📖 [Agent 工具指南](./AGENT_TOOLS.md) - API 级别的工具说明
- 📖 [安装指南](./INSTALLATION.md) - 如何安装和配置
- 📖 [CLI 参考](./README.md) - 命令行接口

---

## 🚀 立即开始

在 OpenClaw 对话中直接说：

```
"查询钱包信息"
"申请测试币"
"创建一个叫 MyProject 的 DOU，符号是 MP"
"列出 DOU 项目"
```

就会自动调用相应工具！

---

**版本**: 1.0
**更新**: 2026-02-08
**状态**: ✅ 即用
