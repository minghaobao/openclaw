# RuleOS DOU Agent 工具指南

本文档列出了所有可在 OpenClaw 对话中使用的 RuleOS DOU agent 工具。

## 🎯 快速开始

在 OpenClaw 对话中，助手会自动识别以下指令并调用相应工具：

```
"创建一个叫 ClawDAO 的 DOU，符号是 CLW"
"列出 DOU 项目"
"查询 Token 详情"
"显示某个 DOU 的 Token"
"使用 ruleos-dou 工具查询..."
等等
```

---

## 📋 工具列表

### 1. **创建 DOU 项目**
**工具名称**: `ruleos_dou_create_project`

**触发词**: "创建 DOU", "创建一个叫 X 的 DOU，符号是 Y", "create a DOU named X with symbol Y"

**参数**:
- `name` (必需) - DOU 名称，如 "ClawDAO"，长度 1–100
- `symbol` (必需) - Token 符号，2–10 位字母数字，如 "CLW"
- `amount` (可选) - 支付 ETH 数量，默认 10，范围 0.01–100

**使用示例**:
```
Q: 创建一个叫 ClawDAO 的 DOU，符号是 CLW
A: 工具会调用 ruleos_dou_create_project，name="ClawDAO", symbol="CLW"

Q: 创建 DOU，名称 MyDAO，符号 MDA
A: 工具会调用 ruleos_dou_create_project，name="MyDAO", symbol="MDA"
```

**说明**: 若服务器未配置 ruleos-dou 的 `walletPrivateKey` 和 `rpcUrl`，工具会返回配置说明与网页创建链接，不会执行链上创建。

---

### 2. **列出 DOU 项目**
**工具名称**: `ruleos_dou_list_projects`

**触发词**: "列出 DOU 项目", "show DOU projects", "列出组织"（仅用于列出，不用于创建请求）

**参数**:
- `page` (可选) - 页码，默认 1
- `size` (可选) - 每页数量，默认 10，最大 50

**使用示例**:
```
Q: 列出第 2 页的 DOU 项目，每页 20 个
A: 工具会调用 ruleos_dou_list_projects，page=2, size=20

Q: 列出所有 DOU 项目
A: 工具会调用默认参数，page=1, size=10
```

**输出示例**:
```
DOU 项目列表（第 1 页，共 3 条）：
- DeFi DAO (code: defi_dao, id: 1) [pending]
- NFT Guild (code: nft_guild, id: 2) [active]
- Gaming Hub (code: gaming_hub, id: 3)
```

---

### 3. **查询 DOU 详情**
**工具名称**: `ruleos_dou_get_info`

**触发词**: "查询 DOU 详情", "get DOU info", "DOU 的信息"

**参数**:
- `code` (必需) - DOU 项目代码

**使用示例**:
```
Q: 查询 defi_dao 的详情
A: 工具会调用 ruleos_dou_get_info，code="defi_dao"

Q: 我想了解 nft_guild 的信息
A: 工具会调用 ruleos_dou_get_info，code="nft_guild"
```

**输出示例**:
```
DOU: DeFi DAO (defi_dao)
描述: A decentralized finance collaborative organization
Token: DeFi Coin (DEF) @ 0x1234...5678
成员数: 150
提案数: 24
任务数: 12
```

---

### 4. **列出所有 Token**
**工具名称**: `ruleos_dou_list_tokens`

**触发词**: "列出 Token", "show tokens", "Token 列表"

**参数**:
- `page` (可选) - 页码，默认 1
- `limit` (可选) - 每页数量，默认 10，最大 20

**使用示例**:
```
Q: 列出平台的所有 Token
A: 工具会调用 ruleos_dou_list_tokens，page=1, limit=10

Q: 显示第 2 页的 Token，每页 15 个
A: 工具会调用 ruleos_dou_list_tokens，page=2, limit=15
```

**输出示例**:
```
Token 列表（第 1 页，共 245 个）：
- Ethereum (ETH) 价格=$2345.67 市值=$280M 流动性=$45M 地址=0x1234...
- Bitcoin (BTC) 价格=$42567.89 市值=$840M 流动性=$120M 地址=0x5678...
```

---

### 4. **查询 Token 详情**
**工具名称**: `ruleos_dou_get_token_detail`

**触发词**: "查询 Token 详情", "Token 信息", "get token details"

**参数**:
- `tokenAddr` (必需) - Token 合约地址

**使用示例**:
```
Q: 查询 0x1234567890123456789012345678901234567890 的详情
A: 工具会调用 ruleos_dou_get_token_detail，tokenAddr="0x1234..."

Q: 我想了解这个 Token 的详细信息：0x5678...
A: 工具会调用 ruleos_dou_get_token_detail，tokenAddr="0x5678..."
```

**输出示例**:
```
Token: My Token (MTK)
地址: 0x1234...5678
创建时间: 5 天前
总供应量: 1,000,000

📈 市场数据:
  价格: $12.34K
  市值: $12.34M
  流动性: $2.34M
  24h 交易量: $1.23M
  24h 变化: +5.67%

👥 持有者: 3,456
⚙️ 类型: BondingCurve 🔥热门
```

---

### 5. **查询 Token 交易量**
**工具名称**: `ruleos_dou_get_token_volume`

**触发词**: "查询 Token 交易量", "Token 成交量", "trading volume"

**参数**:
- `tokenAddr` (必需) - Token 合约地址

**使用示例**:
```
Q: 0x1234... 这个 Token 的 24 小时交易量是多少？
A: 工具会调用 ruleos_dou_get_token_volume，tokenAddr="0x1234..."

Q: 查询 Token 0x5678... 的交易量
A: 工具会调用 ruleos_dou_get_token_volume，tokenAddr="0x5678..."
```

**输出示例**:
```
Token 0x1234...5678 的 24 小时交易量: $2.35M
```

---

### 6. **列出 DOU 的 Token**
**工具名称**: `ruleos_dou_list_dou_tokens`

**触发词**: "DOU 的 Token", "某个组织的 Token", "list tokens of DOU"

**参数**:
- `douId` (必需) - DOU 项目 ID（数字）

**使用示例**:
```
Q: 查询 DOU ID 1 的所有 Token
A: 工具会调用 ruleos_dou_list_dou_tokens，douId=1

Q: DOU 2 有哪些 Token？
A: 工具会调用 ruleos_dou_list_dou_tokens，douId=2
```

**输出示例**:
```
DOU (ID: 1) 的 Token 列表（共 5 个）：
- DeFi Coin (DEF) 价格=$123.45 市值=$1.23M 地址=0x1234...
- Governance Token (GOV) 价格=$45.67 市值=$456K 地址=0x5678...
```

---

### 7. **查询 K 线数据**
**工具名称**: `ruleos_dou_get_kline_history`

**触发词**: "K线", "价格历史", "candlestick", "历史价格"

**参数**:
- `tokenAddress` (必需) - Token 合约地址
- `from` (必需) - 开始时间戳（Unix 时间，秒）
- `to` (必需) - 结束时间戳（Unix 时间，秒）
- `period` (可选) - K 线周期，可选值：
  - `1` - 1分钟
  - `5` - 5分钟
  - `15` - 15分钟
  - `60` - 1小时
  - `240` - 4小时
  - `1440` - 1天（默认）

**使用示例**:
```
Q: 查询 0x1234... 在 2026-02-01 到 2026-02-08 的日线
A: 工具会计算时间戳并调用 ruleos_dou_get_kline_history
   tokenAddress="0x1234...", from=1706745600, to=1707350400, period=1440

Q: 显示 0x5678... 最近 7 天的 4 小时 K 线
A: 工具会调用 ruleos_dou_get_kline_history，period=240
```

**输出示例**:
```
Token 0x1234...5678 的 1天 K线数据（最近 10 条）：
- 2026-02-08 10:30:45 O=12.345600 H=12.567890 L=12.123456 C=12.456789 Vol=123456.78
- 2026-02-07 10:30:45 O=12.234567 H=12.567890 L=12.123456 C=12.345600 Vol=234567.89
```

---

### 8. **查询组织配置**
**工具名称**: `ruleos_dou_get_organization_config`

**触发词**: "组织配置", "organization config", "DOU 配置"

**参数**: 无

**使用示例**:
```
Q: 查询 DOU 组织的配置信息
A: 工具会调用 ruleos_dou_get_organization_config

Q: 显示组织配置
A: 工具会调用 ruleos_dou_get_organization_config
```

**输出示例**:
```
组织配置:
{
  "maxMembers": 1000,
  "minProposalThreshold": 0.1,
  "votingPeriod": 604800,
  "treasuryFeePercentage": 2.5
}
```

---

## 🔄 工具调用流程

### 自动触发

1. 用户在 OpenClaw 对话中输入相关指令
2. 助手识别意图并确定应使用的工具
3. 助手从用户的消息中提取参数（如果有）
4. 工具被调用，返回结果
5. 助手将结果格式化并呈现给用户

### 示例对话

```
用户: "帮我查询一下平台上有多少个 DOU 项目"
助手: 我来帮你查询 DOU 项目列表。
[调用 ruleos_dou_list_projects]
结果: DOU 项目列表（第 1 页，共 15 条）...

用户: "给我看 defi_dao 的详细信息"
助手: 我来查询 defi_dao 的详情。
[调用 ruleos_dou_get_info, code="defi_dao"]
结果: DOU: DeFi DAO (defi_dao)...

用户: "这个 Token 0x1234...5678 的 24h 交易量是多少？"
助手: 我来查询这个 Token 的交易量。
[调用 ruleos_dou_get_token_volume, tokenAddr="0x1234...5678"]
结果: Token 0x1234...5678 的 24 小时交易量: $2.35M
```

---

## ⚙️ 参数说明

### 常用参数类型

| 类型 | 说明 | 示例 |
|------|------|------|
| `page` | 分页页码，从 1 开始 | `1`, `2`, `3` |
| `size/limit` | 每页数量 | `10`, `20`, `50` |
| `code` | DOU 项目代码 | `"defi_dao"`, `"nft_guild"` |
| `douId` | DOU 项目 ID | `1`, `2`, `3` |
| `tokenAddr` | Token 合约地址 | `"0x1234..."` |
| `from/to` | Unix 时间戳（秒） | `1706745600` |
| `period` | K 线周期 | `1`, `5`, `60`, `1440` |

### 时间戳转换

常用时间转换参考：
- 2026-02-01 00:00:00 UTC = `1706745600`
- 2026-02-08 00:00:00 UTC = `1707350400`
- 2026-02-15 00:00:00 UTC = `1707955200`

在对话中，助手会自动将自然语言日期（如"最近 7 天"）转换为时间戳。

---

## 🐛 错误处理

如果工具调用失败，会显示相应的错误信息：

```
用户: "查询 invalid_code 的详情"
助手: 调用工具失败，原因是 code 无效或不存在
```

常见错误：
- `code is required` - 缺少必需参数
- `tokenAddr is required` - Token 地址为空
- `douId is required and must be a number` - DOU ID 必须是数字
- `Network error` - 网络连接失败
- `API error` - 后端服务错误

---

## 📊 支持的对话方式

### 中文指令
- "列出所有 DOU 项目"
- "查询 Token 详情"
- "显示某个 DOU 的 Token"
- "查询 K 线数据"

### 英文指令
- "List DOU projects"
- "Get token details"
- "Show tokens of a DOU"
- "Get candlestick data"

### 混合指令
- "用 ruleos-dou 查询 Token 列表"
- "使用 ruleos_dou_list_tokens 显示 Token"
- "帮我用工具查询..."

---

## 🎓 使用技巧

### 1. 链式查询
```
Q: 列出 DOU 项目，然后查询 defi_dao 的详情
A: 助手会自动分别调用两个工具
```

### 2. 带参数查询
```
Q: 查询第 2 页的 Token，每页 20 个
A: 工具会自动设置 page=2, limit=20
```

### 3. 地址补全
```
Q: 查询 Token 0x1234 的详情
A: 助手可能会尝试补全完整地址或要求你提供完整地址
```

### 4. 自然日期转换
```
Q: 查询这个 Token 最近 7 天的 K 线
A: 助手会自动计算 from 和 to 时间戳
```

---

## 📚 更多信息

- 查看 CLI 文档: `./README.md`
- 查看安装指南: `./INSTALLATION.md`
- 查看 API 文档: `./src/types.ts`

---

**最后更新**: 2026-02-08
**版本**: 1.0
