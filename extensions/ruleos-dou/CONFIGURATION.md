# RuleOS DOU 扩展配置指南

## 问题

创建 DOU 需要钱包配置。如果没有配置钱包，agent tools 会返回配置说明而不是实际创建。

## 解决方案：配置钱包

### 方法 1: 通过 OpenClaw 配置文件（推荐）

在 OpenClaw 的配置中添加 RuleOS DOU 插件的钱包配置：

```json
{
  "plugins": {
    "ruleos-dou": {
      "enabled": true,
      "apiBaseUrl": "https://dou-testnet.ruleos.com",
      "rpcUrl": "https://rpc-testnet.ruleos.com",
      "chainId": 801,
      "walletPrivateKey": "0x1c9234d019d01e15b08a0b775c1cba74aa7e39ff8d50f91f4ac908d79f190955",
      "authTtlSeconds": 3600
    }
  }
}
```

### 方法 2: 通过环境变量

```bash
export RULEOS_DOU_WALLET_PRIVATE_KEY="0x1c9234d019d01e15b08a0b775c1cba74aa7e39ff8d50f91f4ac908d79f190955"
export RULEOS_DOU_RPC_URL="https://rpc-testnet.ruleos.com"
```

### 方法 3: 通过 CLI（如果支持）

```bash
openclaw config set ruleos-dou.walletPrivateKey "0x1c9234d019d01e15b08a0b775c1cba74aa7e39ff8d50f91f4ac908d79f190955"
openclaw config set ruleos-dou.rpcUrl "https://rpc-testnet.ruleos.com"
```

---

## 可用的测试账户

### 账户 1: ClawAO 创建账户 (推荐用于创建 DOU)

```
地址: 0x66616cD3511C4e80f896EB8162dFbB3a2e958A65
私钥: 0x1c9234d019d01e15b08a0b775c1cba74aa7e39ff8d50f91f4ac908d79f190955
余额: ~965 ETH (足够创建多个 DOU)
```

### 账户 2: 测试接收地址 1

```
地址: 0x4035a9EbE085983fa449beEc22D78afc9ABCb683
已接收: 8000 ETH (前面转的)
```

### 账户 3: 测试接收地址 2

```
地址: 0x71f210316Ee54b99B75BC2B53562685a0c3C7f56
已接收: 1000 ETH (前面转的)
```

---

## 在 OpenClaw 中配置的步骤

### 步骤 1: 找到 OpenClaw 的配置文件

通常位于：
- macOS: `~/.config/openclaw/config.json`
- Linux: `~/.config/openclaw/config.json`
- Windows: `%APPDATA%\openclaw\config.json`

### 步骤 2: 添加或修改配置

打开配置文件，找到 `plugins` 部分，添加：

```json
"ruleos-dou": {
  "enabled": true,
  "apiBaseUrl": "https://dou-testnet.ruleos.com",
  "rpcUrl": "https://rpc-testnet.ruleos.com",
  "chainId": 801,
  "walletPrivateKey": "0x1c9234d019d01e15b08a0b775c1cba74aa7e39ff8d50f91f4ac908d79f190955"
}
```

### 步骤 3: 重启 OpenClaw

重启 OpenClaw 以应用配置。

### 步骤 4: 验证配置

在 OpenClaw 对话中询问：
```
查询钱包信息
```

应该返回：
```
💼 钱包信息
地址: 0x66616cD3511C4e80f896EB8162dFbB3a2e958A65
余额: 965.56790756 ETH
Chain ID: 801
当前区块: [区块号]
```

---

## 配置完成后的使用

配置完成后，你就可以在 OpenClaw 对话中创建 DOU：

```
你: "创建一个叫 ClawDAO 的 DOU，符号是 CLW"
→ 助手调用 ruleos_dou_create_project
→ 钱包自动签名和转账
→ DOU 创建成功！
```

---

## 配置项说明

| 配置项 | 必需 | 说明 |
|--------|------|------|
| `enabled` | 否 | 是否启用插件（默认 true） |
| `apiBaseUrl` | 否 | RuleOS DOU API 地址 |
| `rpcUrl` | 是（创建 DOU 时） | 以太坊 RPC 节点地址 |
| `chainId` | 否 | 链 ID（默认 801 - RuleOS 测试网） |
| `walletPrivateKey` | 是（创建 DOU 时） | 钱包私钥（用于签名和转账） |
| `authTtlSeconds` | 否 | 认证过期时间（默认 3600 秒） |
| `faucetUrl` | 否 | 龙头 API 地址（可选） |
| `walletPath` | 否 | 本地钱包文件路径（可选） |

---

## 常见问题

### Q: 怎么知道私钥是否正确？
A: 在 OpenClaw 中执行"查询钱包信息"，应该返回对应的地址和余额。

### Q: 私钥可以暴露吗？
A: **不能！** 私钥是绝对机密的。上面提供的私钥仅用于**测试目的**，不应该存储任何真实资产。

### Q: 如何更换钱包？
A: 修改配置文件中的 `walletPrivateKey` 值，然后重启 OpenClaw。

### Q: 没有 RPC URL 会怎样？
A: 查询工具正常工作，但创建 DOU 会失败。

---

## 完成配置后

配置完成后，所有工具都会正常工作：

✅ **查询工具**（无需钱包）:
- 列出 DOU 项目
- 查询 DOU 详情
- 列出 Token

✅ **钱包工具**（需要钱包）:
- 查询钱包信息

✅ **创建工具**（需要钱包）:
- 创建 DOU 项目

---

**版本**: 1.0
**最后更新**: 2026-02-08
