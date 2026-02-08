# RuleOS DOU Extension 安装指南

## 📦 安装方式

### 方式一：从 NPM (推荐生产环境)

```bash
# 在已运行的 OpenClaw 系统中安装
openclaw plugin install @openclaw/ruleos-dou
```

### 方式二：本地安装 (推荐开发环境)

1. **克隆或复制源文件**
   ```bash
   # 假设已有 OpenClaw 项目
   cd /path/to/openclaw

   # 复制 RuleOS DOU extension
   cp -r /passinger/projects/ClawdBot/extensions/ruleos-dou ./extensions/
   ```

2. **安装依赖**
   ```bash
   cd extensions/ruleos-dou
   pnpm install
   ```

3. **构建（如需要）**
   ```bash
   cd extensions/ruleos-dou
   pnpm build
   ```

4. **重启 OpenClaw**
   ```bash
   # 停止已运行的 openclaw
   openclaw stop

   # 重新启动（自动加载新 extension）
   openclaw start
   ```

### 方式三：从本地 Workspace

如果在同一个 monorepo 中开发：

```bash
# 在根 package.json 中添加
{
  "workspaces": [
    "packages/*",
    "extensions/*"
  ]
}

# 然后运行
pnpm install
pnpm build
openclaw start
```

## ⚙️ 配置

### 环境变量配置

创建或修改 `.env` 文件：

```bash
# RuleOS DOU 配置
RULEOS_DOU_ENABLED=true
RULEOS_DOU_API_BASE=https://dou-testnet.ruleos.com
RULEOS_DOU_RPC_URL=https://rpc-testnet.ruleos.com
RULEOS_DOU_CHAIN_ID=801

# 钱包配置（可选）
WALLET_PRIVATE_KEY=0x...          # 钱包私钥（用于认证和签名）
RULEOS_DOU_WALLET_PATH=...        # 钱包文件路径（用于 Keystore）

# 龙头配置（可选）
RULEOS_DOU_FAUCET_URL=https://dou-testnet.ruleos.com
RULEOS_DOU_AUTH_TTL_SECONDS=3600  # 认证有效期
```

### OpenClaw 配置文件

在 `openclaw.config.ts` 或 `openclaw.config.json` 中：

```typescript
export default {
  extensions: {
    ruleos: {
      enabled: true,
      apiBaseUrl: 'https://dou-testnet.ruleos.com',
      chainId: 801,
      rpcUrl: 'https://rpc-testnet.ruleos.com',
      // 可选：配置钱包
      walletPrivateKey: process.env.WALLET_PRIVATE_KEY,
      authTtlSeconds: 3600,
      faucetUrl: 'https://dou-testnet.ruleos.com'
    }
  }
}
```

## ✅ 验证安装

### 1. 检查扩展是否已加载

```bash
# 查看已加载的扩展
openclaw extensions list

# 应该看到：
# RuleOS DOU (测试网) - 去中心化组织协作平台集成
```

### 2. 测试 CLI 命令

```bash
# 显示帮助信息
openclaw dou help

# 查询 Token 列表
openclaw dou token list

# 查询 Token 详情
openclaw dou token info 0x...

# 查询 DOU 信息
openclaw dou info CODE
```

### 3. 测试龙头功能（需配置钱包）

```bash
# 获取测试币
openclaw dou faucet --address 0x... --wait

# 查看帮助
openclaw dou faucet --help
```

### 4. 查看配置

```bash
# 显示当前配置
openclaw dou config

# JSON 格式输出
openclaw dou config --json
```

## 🔐 钱包配置（可选但推荐）

### 使用私钥方式

```bash
# 设置环境变量或配置文件中的私钥
export WALLET_PRIVATE_KEY=0xYourPrivateKeyHere

# 重启 openclaw 使配置生效
openclaw restart
```

### 使用 Keystore 方式

```bash
# 创建钱包（保存为 Keystore 文件）
openclaw dou wallet create --password YourPassword

# 导入现有钱包
openclaw dou wallet import --key 0xPrivateKey --password YourPassword

# 列出所有钱包
openclaw dou wallet list

# 设置默认钱包
openclaw dou wallet default 0xAddress
```

## 📋 依赖检查

Extension 需要的依赖（会自动安装）：

```json
{
  "dependencies": {
    "ethers": "^6.13.0",    // Web3 库
    "zod": "^4.3.6"         // 数据验证
  },
  "devDependencies": {
    "openclaw": "workspace:*",
    "vitest": "^1.0.0"
  }
}
```

## 🐛 故障排除

### 问题：Extension 未加载

**解决方案**:
```bash
# 1. 检查文件结构
ls extensions/ruleos-dou/index.ts

# 2. 验证 package.json 中的 openclaw 字段
cat extensions/ruleos-dou/package.json | grep -A 10 '"openclaw"'

# 3. 重新安装依赖
pnpm install

# 4. 重建 OpenClaw
pnpm build

# 5. 重启
openclaw restart
```

### 问题：命令无法执行

**解决方案**:
```bash
# 检查命令是否已注册
openclaw dou help

# 如果失败，查看日志
openclaw logs | grep -i dou

# 检查 extension 状态
openclaw extensions list --verbose
```

### 问题：钱包认证失败

**解决方案**:
```bash
# 1. 检查私钥格式
echo $WALLET_PRIVATE_KEY

# 2. 验证钱包是否有效
openclaw dou wallet list

# 3. 检查认证配置
openclaw dou config | grep -i auth

# 4. 清除缓存和临时文件
rm -rf ~/.clawdbot/extensions/ruleos-dou/
```

### 问题：龙头请求失败

**解决方案**:
```bash
# 1. 检查网络连接
curl -I https://dou-testnet.ruleos.com/api/faucet

# 2. 检查余额
openclaw dou token list

# 3. 查看详细错误
openclaw dou faucet --address 0x... --wait --verbose

# 4. 检查龙头配置
openclaw dou config --json | grep faucet
```

## 🔄 更新 Extension

### 从 NPM 更新

```bash
# 检查最新版本
npm view @openclaw/ruleos-dou version

# 更新到最新版本
openclaw plugin update @openclaw/ruleos-dou

# 重启服务
openclaw restart
```

### 本地开发更新

```bash
cd extensions/ruleos-dou

# 拉取最新代码
git pull

# 重新安装依赖和构建
pnpm install
pnpm build

# 返回根目录重启
cd ../..
openclaw restart
```

## 📚 使用示例

### 查询 Token

```bash
# 列出所有 Token
openclaw dou token list --page 1 --limit 10

# 查询特定 Token 详情
openclaw dou token info 0x123abc...

# JSON 格式输出
openclaw dou token list --json > tokens.json
```

### 管理 DOU

```bash
# 查询 DOU 信息
openclaw dou info DAO_CODE

# 列出 DOU 的 Token
openclaw dou info DAO_CODE --tokens
```

### 钱包操作

```bash
# 创建新钱包
openclaw dou wallet create

# 导入钱包
openclaw dou wallet import

# 列出钱包
openclaw dou wallet list

# 获取测试币
openclaw dou faucet --wait
```

## 📞 获取帮助

```bash
# 查看所有 dou 命令
openclaw dou help

# 查看特定子命令帮助
openclaw dou token help
openclaw dou wallet help
openclaw dou faucet help

# 查看插件信息
openclaw extensions info ruleos-dou
```

## 🎯 下一步

1. **配置钱包** - 设置 WALLET_PRIVATE_KEY 或创建 Keystore 钱包
2. **获取测试币** - 使用龙头命令
3. **创建 Token** - 使用 DOU 创建流程
4. **查询数据** - 浏览 Token 和 DOU 信息
5. **参与治理** - 使用治理命令（需 Token 持有）

## 📝 系统要求

- Node.js 22+
- OpenClaw 最新版本
- ethers.js v6
- pnpm 或 npm

---

需要帮助？查看 [README.md](./README.md) 或提交 Issue
