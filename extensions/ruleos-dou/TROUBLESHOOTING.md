# RuleOS DOU 工具故障排除指南

## 问题 1: 查询钱包信息显示错误的地址

### 症状
```
地址: 0x71f210316Ee54b99B75BC2B53562685a0c3C7f56  ❌ 错误（这是接收地址）
应该显示: 0x66616cD3511C4e80f896EB8162dFbB3a2e958A65  ✅ 正确（配置的钱包地址）
```

### 原因
OpenClaw 的 ruleos-dou 插件配置中没有设置 `walletPrivateKey`。

### 解决方案

#### 方法 A: 通过配置文件（推荐）

1. **找到 OpenClaw 配置文件**:
   - macOS/Linux: `~/.config/openclaw/config.json`
   - Windows: `%APPDATA%\openclaw\config.json`

2. **编辑配置文件**，添加钱包配置:
   ```json
   {
     "plugins": {
       "ruleos-dou": {
         "enabled": true,
         "apiBaseUrl": "https://dou-testnet.ruleos.com",
         "rpcUrl": "https://rpc-testnet.ruleos.com",
         "chainId": 801,
         "walletPrivateKey": "0x1c9234d019d01e15b08a0b775c1cba74aa7e39ff8d50f91f4ac908d79f190955"
       }
     }
   }
   ```

3. **重启 OpenClaw**

4. **验证配置**:
   ```
   你: "查询钱包信息"
   应该返回:
   💼 钱包信息
   地址: 0x66616cD3511C4e80f896EB8162dFbB3a2e958A65  ✅ 正确
   余额: 965.56790756 ETH
   Chain ID: 801
   当前区块: [某个区块号]
   ```

---

## 问题 2: 查询项目详情返回 "undefined"

### 症状
```
你: "查询项目 Doge 的详细信息"
返回: "DOU: undefined (500)"  ❌ 错误
```

### 原因
1. 工具期望的是**项目代码**（如 `LMB0ME7`），但用户提供的是**项目名称**（如 `Doge`）
2. 助手没有正确转换用户输入的项目名称为项目代码

### 解决方案

#### 方法 A: 先列出项目，再查询详情（推荐）

```
你: "列出 DOU 项目"
→ 查看列表找到项目代码
→ 例如: CLAW (code: LMB0ME7, id: 539)

你: "查询 LMB0ME7 的详细信息"
→ 助手返回正确的项目信息 ✅
```

#### 方法 B: 使用完整的项目代码

需要告诉助手具体的项目代码：
```
你: "查询项目代码 LMB0ME7 的详细信息"
→ 工具正确执行 ✅
```

#### 方法 C: 在 agent-tools 中改进（高级）

修改 `src/tools/agent-tools.ts` 中的 `getDouInfoSchema()` 描述，指导助手使用项目代码：

```typescript
function getDouInfoSchema() {
  return {
    type: "object",
    properties: {
      code: {
        type: "string",
        description: "项目代码（如 LMB0ME7），而不是项目名称。可先列出项目找到代码。"
      },
    },
    required: ["code"],
    additionalProperties: false,
  };
}
```

---

## 问题 3: 创建 DOU 返回 "No output"

### 症状
```
你: "创建一个叫 ClawDAO 的 DOU，符号是 CLW"
返回: "No output — tool completed successfully"  ⚠️ 无输出
```

### 原因
1. 钱包未配置（见问题 1）
2. 或者创建过程在后台成功，但返回消息没有正确显示

### 解决方案

#### 先决条件：配置钱包
确保按**问题 1**的解决方案配置了 `walletPrivateKey`。

#### 验证步骤

1. **验证钱包配置**:
   ```
   你: "查询钱包信息"
   应该显示正确的钱包地址和余额
   ```

2. **检查余额**:
   ```
   需要至少 10 ETH 来创建 DOU（默认金额）
   ```

3. **创建 DOU**:
   ```
   你: "创建一个叫 ClawDAO 的 DOU，符号是 CLW"

   应该返回:
   💼 DOU 创建已提交。名称：ClawDAO，符号：CLW。
   交易哈希：0x...
   后台处理需几分钟，请稍后在 DOU 列表中查看。
   ```

4. **验证创建成功**:
   ```
   (等待 1-2 分钟后)
   你: "列出 DOU 项目"
   应该能在列表中看到 ClawDAO
   ```

---

## 完整工作流程检查清单

### ✅ 基本设置

- [ ] 已配置 `walletPrivateKey` 在 OpenClaw 配置文件中
- [ ] 已配置 `rpcUrl`: `https://rpc-testnet.ruleos.com`
- [ ] 已重启 OpenClaw

### ✅ 验证配置

```
你: "查询钱包信息"
返回值检查：
- ☑️ 地址显示为 0x66616cD3511C4e80... (正确的钱包地址)
- ☑️ 余额显示为数字（如 965.56790756 ETH）
- ☑️ Chain ID 显示为 801
- ☑️ 区块号显示为数字
```

### ✅ 使用工具

```
步骤 1: 查询钱包信息
你: "查询钱包信息"

步骤 2: 列出 DOU 项目
你: "列出 DOU 项目"

步骤 3: 查询项目详情（使用项目代码）
你: "查询项目 LMB0ME7 的详细信息"

步骤 4: 创建新 DOU
你: "创建一个叫 MyDAO 的 DOU，符号是 MYDAO"
(等待 1-2 分钟后台处理)

步骤 5: 验证创建结果
你: "列出 DOU 项目"
```

---

## 常见问题

### Q: 私钥在哪里获取？
A: 使用前面提供的测试账户私钥：
```
0x1c9234d019d01e15b08a0b775c1cba74aa7e39ff8d50f91f4ac908d79f190955
```
这个私钥拥有足够的测试 ETH 来创建多个 DOU。

### Q: 可以修改钱包吗？
A: 可以。编辑配置文件中的 `walletPrivateKey`，然后重启 OpenClaw。

### Q: 创建 DOU 需要多长时间？
A: 后台处理通常需要 1-10 分钟。可以稍后查看项目列表来确认。

### Q: 创建 DOU 需要多少 ETH？
A: 默认 10 ETH，可以通过参数自定义（0.01-100 ETH）：
```
你: "创建一个叫 Test 的 DOU，符号是 TST，用 5 ETH"
```

### Q: 如何找到项目代码？
A: 先列出所有项目：
```
你: "列出 DOU 项目"
返回: CLAW (code: LMB0ME7, id: 539)  ← 这里 "LMB0ME7" 就是项目代码
```

---

## 调试模式

如果问题仍未解决，检查以下内容：

1. **OpenClaw 配置文件是否存在?**
   ```bash
   cat ~/.config/openclaw/config.json
   ```

2. **钱包私钥是否正确?**
   ```bash
   # 应该返回: 0x66616cD3511C4e80f896EB8162dFbB3a2e958A65
   ```

3. **RPC URL 是否可访问?**
   ```bash
   curl https://rpc-testnet.ruleos.com
   ```

4. **检查 OpenClaw 日志**:
   查看 OpenClaw 的启动日志是否有错误消息

---

**版本**: 1.0
**最后更新**: 2026-02-08
