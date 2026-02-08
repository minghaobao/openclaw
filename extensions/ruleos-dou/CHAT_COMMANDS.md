# RuleOS DOU Chat 命令指南

本文档介绍所有可在 OpenClaw 对话中直接调用的 DOU 相关操作命令（agent 工具）。

## 📋 完整工具列表（13 个）

### 查询工具（8 个）

| 工具 | 功能 | 中文触发词 |
|------|------|----------|
| `ruleos_dou_list_projects` | 列出 DOU 项目 | "列出 DOU 项目" |
| `ruleos_dou_get_info` | 查询 DOU 详情 | "查询 DOU 详情" |
| `ruleos_dou_list_tokens` | 列出所有 Token | "列出 Token" |
| `ruleos_dou_get_token_detail` | 查询 Token 详情 | "查询 Token 详情" |
| `ruleos_dou_get_token_volume` | 查询交易量 | "查询交易量" |
| `ruleos_dou_list_dou_tokens` | 列出 DOU 的 Token | "DOU 的 Token" |
| `ruleos_dou_get_kline_history` | 查询 K 线数据 | "查询 K 线" |
| `ruleos_dou_get_organization_config` | 查询组织配置 | "组织配置" |

### 操作工具（5 个）✨

| 工具 | 功能 | 中文触发词 | 参数 |
|------|------|----------|------|
| **`ruleos_dou_wallet_info`** | 查询钱包信息 | "查询钱包信息" | 无 |
| **`ruleos_dou_wallet_list`** | 列出已保存的钱包 | "列出钱包" | 无 |
| **`ruleos_dou_wallet_balance`** | 查询余额 | "查询余额" | address (可选) |
| **`ruleos_dou_request_faucet`** | 申请测试币 | "申请测试币" | address (可选) |
| **`ruleos_dou_create_project`** | 创建 DOU 项目 | "创建 DOU 项目" | name, symbol, amount (可选) |

---

## 🔧 新增操作命令详解

### 1. 查询钱包信息
**工具名**: `ruleos_dou_wallet_info`

**触发方式**:
```
"查询钱包信息"
"显示我的钱包"
"钱包信息"
"我的钱包地址是什么"
```

**参数**: 无

**示例对话**:
```
Q: 查询钱包信息
A:
💼 钱包信息
地址: 0x1234567890123456789012345678901234567890
余额: 15.5 ETH
Chain ID: 801
当前区块: 12345678
```

---

### 2. 列出钱包
**工具名**: `ruleos_dou_wallet_list`

**触发方式**:
```
"列出钱包"
"显示保存的钱包"
"我有哪些钱包"
"列出已保存的钱包"
```

**参数**: 无

**示例对话**:
```
Q: 列出钱包
A:
已保存的钱包（共 3 个）：
- My Wallet (0x1234...5678) [默认]
- Trading Wallet (0x9abc...def0)
- Backup Wallet (0x2468...1357)
```

---

### 3. 查询余额
**工具名**: `ruleos_dou_wallet_balance`

**触发方式**:
```
"查询余额"
"我的余额"
"0x1234...5678 的余额是多少"
"查询某个地址的余额"
```

**参数**:
- `address` (可选) - 要查询的地址，默认为当前钱包地址

**示例对话**:
```
Q: 查询余额
A:
💰 0x1234567890123456789012345678901234567890
   余额: 15.5 ETH

Q: 查询 0x9abc...def0 的余额
A:
💰 0x9abcdef0123456789012345678901234567890ab
   余额: 8.25 ETH
```

---

### 4. 申请龙头/测试币 ⭐ 关键命令
**工具名**: `ruleos_dou_request_faucet`

**触发方式**:
```
"申请测试币"
"使用龙头获取 ETH"
"请求龙头转账"
"我需要测试币"
"为我申请龙头"
```

**参数**:
- `address` (可选) - 目标地址，默认为当前钱包

**流程说明**:
1. 检查当前余额
2. 如果 >= 0.1 ETH，提示余额充足
3. 如果 < 0.1 ETH，自动向龙头申请
4. 等待交易确认
5. 显示新余额

**示例对话**:
```
Q: 申请测试币
A:
🚰 向 0x1234...5678 申请测试币...
✅ 龙头申请成功!
   交易哈希: 0xabcd...ef01
   新余额: 10.5 ETH

Q: 为我的另一个钱包申请测试币：0x9abc...def0
A:
🚰 向 0x9abc...def0 申请测试币...
⏳ 龙头申请已提交但未确认
   交易哈希: 0x2468...1357
   请稍候...
```

---

### 5. 创建 DOU 项目 ⭐⭐ 关键命令
**工具名**: `ruleos_dou_create_project`

**触发方式**:
```
"创建 DOU 项目"
"发射 DOU"
"创建新的去中心化组织"
"我想创建一个 DOU"
```

**参数**:
- `name` (必需) - DOU 项目名称
- `symbol` (必需) - Token 符号
- `amount` (可选) - 转账金额，默认 10 ETH
- `waitForCompletion` (可选) - 是否等待完成，默认 true

**流程说明**:
1. 验证参数（名称、符号）
2. 检查余额是否充足
3. 调用 `launch/pre` 获取接收地址
4. 发送指定金额的 ETH
5. 等待交易确认（可选）
6. 轮询检查 DOU 创建状态（可选）
7. 显示创建结果

**示例对话**:
```
Q: 创建一个叫 "DeFi Gateway" 的 DOU，符号是 DGW
A:
📡 创建 DOU: DeFi Gateway (DGW), 金额: 10 ETH...
📡 调用 launch/pre 获取接收地址...
✅ 接收地址: 0xrec...eive
💸 向 0xrec...eive 转账 10 ETH...
📝 交易已提交: 0xtx...hash
✅ 转账已确认，后台正在发射 DOU...
⏳ 轮询创建状态（每 10 秒），最多等待约 10 分钟...
（约 1-2 分钟后）
🎉 DOU 创建成功!
   ID: 42
   名称: DeFi Gateway
   代码: defigateway
   Token: 0xtoken...addr

Q: 用 5 ETH 快速创建一个 DOU，名称是 "Governance Token"，符号是 GOV，不要等待完成
A:
📡 创建 DOU: Governance Token (GOV), 金额: 5 ETH...
...
✅ DOU 创建已启动
   接收地址: 0xrec...eive
   交易哈希: 0xtx...hash
   已转账 5 ETH，后台正在发射中（约需几分钟）
```

---

## 🎯 完整对话流程示例

### 场景：快速启动一个 DOU 项目

```
用户: 帮我快速创建一个 DOU 项目，我需要先检查钱包

助手: 我来帮你检查钱包信息。
[调用 ruleos_dou_wallet_info]

结果:
💼 钱包信息
地址: 0x1234567890123456789012345678901234567890
余额: 15.5 ETH
Chain ID: 801
当前区块: 12345678

用户: 余额充足，现在创建一个叫 "Social DAO" 的项目，符号是 SOCIAL

助手: 我来为你创建这个 DOU 项目。
[调用 ruleos_dou_create_project, name="Social DAO", symbol="SOCIAL"]

创建进度:
📡 创建 DOU: Social DAO (SOCIAL), 金额: 10 ETH...
✅ 转账已确认，后台正在发射 DOU...
⏳ 轮询创建状态...
   第 1/60 次检查...
   第 2/60 次检查...
   第 3/60 次检查...

🎉 DOU 创建成功!
   ID: 128
   名称: Social DAO
   代码: socialdao
   Token: 0x9876543210987654321098765432109876543210

用户: 很好！现在给我列出平台上的 Token

助手: 我来列出平台的所有 Token。
[调用 ruleos_dou_list_tokens]

结果:
Token 列表（第 1 页，共 245 个）：
- Ethereum (ETH) 价格=$2345.67 市值=$280M 流动性=$45M 地址=0x1234...
- Social DAO (SOCIAL) 价格=$12.34 市值=$1.23M 流动性=$200K 地址=0x9876...
```

---

## 💡 使用技巧

### 1. 快速查询和操作链
```
Q: 先查询钱包信息，然后申请测试币，最后创建一个新 DOU
A: 助手会依次调用三个工具
```

### 2. 参数补全
```
Q: 创建 DOU，名称是 GameFi，符号是 GAMEFI
A: 助手会自动使用默认的 10 ETH 金额
```

### 3. 自然语言处理
```
Q: 我的钱包里还有多少钱？
A: 助手识别意图，调用 ruleos_dou_wallet_balance
```

### 4. 错误处理
```
Q: 创建 DOU，我只有 2 ETH
A:
❌ DOU 创建失败: 余额不足: 需要 10 ETH，当前 2 ETH

用户: 申请点测试币
A:
✅ 龙头申请成功!
   新余额: 12 ETH

用户: 现在创建 DOU
A:
🎉 DOU 创建成功!
```

---

## 📊 工具能力对照表

| 功能 | CLI 命令 | Chat 工具 |
|------|---------|----------|
| 钱包信息 | `dou wallet info` | ✅ `ruleos_dou_wallet_info` |
| 钱包列表 | `dou wallet list` | ✅ `ruleos_dou_wallet_list` |
| 查询余额 | `dou wallet balance` | ✅ `ruleos_dou_wallet_balance` |
| 申请龙头 | `dou faucet --wait` | ✅ `ruleos_dou_request_faucet` |
| 创建 DOU | `dou token deploy` | ✅ `ruleos_dou_create_project` |
| 列出项目 | `dou list` | ✅ `ruleos_dou_list_projects` |
| 项目详情 | `dou info CODE` | ✅ `ruleos_dou_get_info` |
| 列出 Token | `dou token list` | ✅ `ruleos_dou_list_tokens` |
| Token 详情 | `dou token info ADDR` | ✅ `ruleos_dou_get_token_detail` |
| 交易量 | `dou token volume` | ✅ `ruleos_dou_get_token_volume` |
| DOU Token | `dou token list --dou` | ✅ `ruleos_dou_list_dou_tokens` |
| K 线数据 | （无 CLI） | ✅ `ruleos_dou_get_kline_history` |
| 组织配置 | `dou config` | ✅ `ruleos_dou_get_organization_config` |

---

## ⚠️ 注意事项

### 1. 创建 DOU 需要 ETH
- 需要至少 10 ETH（默认）
- 可自定义金额
- 请先通过龙头获取测试币

### 2. 龙头申请
- 限制：每个地址不能频繁申请
- 推荐：余额低于 0.1 ETH 时申请
- 等待时间：通常 1-3 分钟

### 3. 创建过程
- 调用 `launch/pre` 获取接收地址
- 必须发送指定金额
- 后台自动处理（1-10 分钟）
- 可选等待完成或立即返回

### 4. 参数要求
- 名称和符号必填
- 地址可选（默认使用当前钱包）
- 金额可选（默认 10 ETH）

---

## 🐛 常见问题

### Q: 为什么龙头申请失败？
**A**:
- 检查网络连接
- 检查龙头是否有余额
- 等待一段时间后重试
- 查看原始错误信息获得更多细节

### Q: DOU 创建一直超时？
**A**:
- 这是正常的，后台可能仍在处理
- 使用 `--no-wait` 选项快速返回
- 稍后在平台查看组织列表

### Q: 如何使用特定的钱包？
**A**:
- 使用 `WALLET_PRIVATE_KEY` 环境变量
- 或在 config 中配置钱包路径
- 对话工具会自动使用配置的钱包

### Q: 能否查询其他地址的余额？
**A**: 可以，在 `ruleos_dou_wallet_balance` 工具中传入 `address` 参数

---

## 📚 相关文档

- [Agent 工具完整指南](./AGENT_TOOLS.md)
- [Agent 工具总结](./AGENT_TOOLS_SUMMARY.md)
- [安装和配置](./INSTALLATION.md)
- [CLI 命令参考](./README.md)

---

**版本**: 1.0
**完成时间**: 2026-02-08
**状态**: ✅ 生产就绪

在 OpenClaw 对话中直接说出这些命令，助手会自动调用相应工具！
