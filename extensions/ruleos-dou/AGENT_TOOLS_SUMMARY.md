# RuleOS DOU Agent 工具扩展总结

## 📢 新增内容

扩展了 **8 个 agent 工具**，使用户在 OpenClaw 对话中可以直接查询 DOU 平台的各类信息。

## 🛠️ 新增工具列表

| 工具名 | 功能 | 触发词 | 参数 |
|--------|------|--------|------|
| `ruleos_dou_list_projects` | 列出所有 DOU 项目 | "列出 DOU 项目" | page, size |
| `ruleos_dou_get_info` | 查询 DOU 详情 | "查询 DOU 详情" | code |
| `ruleos_dou_list_tokens` | 列出所有 Token | "列出 Token" | page, limit |
| **`ruleos_dou_get_token_detail`** ✨ | 查询 Token 详情 | "查询 Token 详情" | tokenAddr |
| **`ruleos_dou_get_token_volume`** ✨ | 查询 Token 交易量 | "查询交易量" | tokenAddr |
| **`ruleos_dou_list_dou_tokens`** ✨ | 列出 DOU 的 Token | "DOU 的 Token" | douId |
| **`ruleos_dou_get_kline_history`** ✨ | 查询 K 线数据 | "查询 K 线" | tokenAddress, from, to, period |
| **`ruleos_dou_get_organization_config`** ✨ | 查询组织配置 | "组织配置" | 无 |

> ✨ 为本次新增的工具

## 🎯 使用场景

### 1️⃣ 项目浏览
```
用户: "列出 DOU 项目"
→ 工具调用: ruleos_dou_list_projects
→ 返回: 项目列表及状态
```

### 2️⃣ 项目详情
```
用户: "查询 defi_dao 的详情"
→ 工具调用: ruleos_dou_get_info(code="defi_dao")
→ 返回: 项目名称、描述、成员数、提案数、Token 信息
```

### 3️⃣ Token 行情
```
用户: "查询 Token 0x1234...5678 的信息"
→ 工具调用: ruleos_dou_get_token_detail(tokenAddr="0x1234...5678")
→ 返回: 价格、市值、流动性、24h 涨跌幅、持有者数等
```

### 4️⃣ 交易量查询
```
用户: "这个 Token 的 24h 交易量是多少？"
→ 工具调用: ruleos_dou_get_token_volume
→ 返回: $2.35M
```

### 5️⃣ DOU Token 列表
```
用户: "DOU ID 1 有哪些 Token？"
→ 工具调用: ruleos_dou_list_dou_tokens(douId=1)
→ 返回: DOU 下所有 Token 列表
```

### 6️⃣ K 线数据
```
用户: "查询这个 Token 最近 7 天的 K 线"
→ 工具调用: ruleos_dou_get_kline_history(period=1440)
→ 返回: 日线 K 线数据
```

### 7️⃣ 组织配置
```
用户: "查询 DOU 的配置"
→ 工具调用: ruleos_dou_get_organization_config()
→ 返回: 组织配置参数
```

## 📝 示例对话

### 完整对话流程

```
用户: 帮我了解一下 DeFi DAO 这个项目

助手: 我来帮你查询 DeFi DAO 的信息。
[调用 ruleos_dou_list_projects]

结果:
DOU 项目列表（第 1 页，共 8 条）：
- DeFi DAO (code: defi_dao, id: 1) [active]
- NFT Guild (code: nft_guild, id: 2) [pending]
...

现在查询 defi_dao 的详细信息...
[调用 ruleos_dou_get_info(code="defi_dao")]

结果:
DOU: DeFi DAO (defi_dao)
描述: A collaborative finance organization
Token: DeFi Coin (DEF) @ 0x1234...5678
成员数: 150
提案数: 24
任务数: 12

想看 DeFi DAO 的 Token 详情吗？
[调用 ruleos_dou_get_token_detail(tokenAddr="0x1234...5678")]

结果:
Token: DeFi Coin (DEF)
地址: 0x1234...5678
创建时间: 5 天前

📈 市场数据:
  价格: $12.34K
  市值: $12.34M
  流动性: $2.34M
  24h 交易量: $1.23M
  24h 变化: +5.67%

👥 持有者: 3,456
⚙️ 类型: BondingCurve 🔥热门
```

## 🔧 技术实现

### 工具文件位置
```
src/tools/agent-tools.ts
```

### 返回格式
所有工具统一返回以下格式：
```typescript
{
  content: [
    { type: "text", text: "用户可读的文本" }
  ],
  details: {
    // 结构化数据，用于进一步处理
  }
}
```

### 参数验证
- 所有参数都经过类型检查
- 分页参数自动限制在合理范围内
- 必需参数缺失时会抛出清晰的错误

## 💡 智能特性

### 1. 自动参数推导
```
用户: "查询第 2 页的 Token，每页 15 个"
→ 助手自动设置: page=2, limit=15
```

### 2. 时间戳自动转换
```
用户: "查询这个 Token 最近 7 天的价格"
→ 助手自动计算 from 和 to 时间戳
```

### 3. 链式调用
```
用户: "先列出项目，再查询第一个项目的 Token"
→ 助手依次调用两个工具
```

### 4. 错误处理
```
用户: "查询无效的 Token 地址"
→ 工具返回清晰的错误信息
→ 助手提示用户需要有效的地址
```

## 📊 支持的操作

### 查询范围
- ✅ 项目列表和详情
- ✅ Token 列表、详情、交易量
- ✅ 项目下的 Token 列表
- ✅ K 线历史数据（多周期）
- ✅ 组织配置参数

### 分页支持
- ✅ 项目列表（page, size）
- ✅ Token 列表（page, limit）
- ✅ DOU Token 列表（支持）

### 数据格式
- ✅ 可读的文本格式（用户展示）
- ✅ 结构化数据格式（进一步处理）
- ✅ 自动数值格式化（价格、市值等）
- ✅ 人类可读的时间格式

## 🚀 使用建议

### 对话策略
1. **先浏览后深入** - 先列出项目/Token，再查询详情
2. **关键数据重点** - 强调价格、市值、交易量等关键指标
3. **链式查询** - 在同一个对话中进行多个相关查询
4. **对比分析** - 查询多个 Token 后进行对比

### 性能优化
- 工具调用时间通常 < 1 秒
- 分页查询支持快速浏览
- 缓存友好的参数设计

## 📚 相关文档

- **详细文档**: `./AGENT_TOOLS.md` - 所有工具的详细说明
- **使用指南**: `./INSTALLATION.md` - 安装和配置
- **CLI 命令**: `./README.md` - 命令行接口

## ✨ 新增工具的优势

| 优势 | 说明 |
|------|------|
| **易用性** | 自然语言触发，无需记住工具名 |
| **灵活性** | 支持多种参数组合和查询方式 |
| **可靠性** | 完整的参数验证和错误处理 |
| **实用性** | 覆盖所有主要的 DOU 查询需求 |
| **扩展性** | 易于添加更多工具 |

---

**版本**: 1.0
**完成时间**: 2026-02-08
**状态**: ✅ 生产就绪

详见: [完整 Agent 工具文档](./AGENT_TOOLS.md)
