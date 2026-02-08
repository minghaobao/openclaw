# RuleOS DOU 扩展使用指南

本指南将引导您完成从钱包创建到智能合约交互的完整流程。

## 快速开始流程

### 1. 创建钱包并获取测试代币

```bash
# 1.1 生成新钱包
cd extensions/ruleos-dou
pnpm dlx tsx scripts/create-wallet.ts

# 输出示例:
# ✅ 钱包创建成功!
# 💼 钱包地址: 0xYourAddressHere...
# 🔑 私钥: 0xYourPrivateKeyHere...
# 📝 钱包信息已保存到 .wallet.json

# 1.2 从水龙头获取测试 ETH
# 访问: https://testnet-faucet.ruleos.com/
# 粘贴您的钱包地址,点击 "领取测试代币"
# 您将获得: 10 ETH + 10000 USDT

# 1.3 检查余额
pnpm dlx tsx scripts/check-balance.ts

# 输出示例:
# 💰 钱包余额查询
# 📍 地址: 0xYourAddressHere...
# 💎 ETH 余额: 10.0 ETH
```

### 2. 配置钱包私钥

将钱包私钥添加到 OpenClaw 配置:

```bash
# 方式 1: 使用 openclaw config set 命令
openclaw config set plugins.entries.ruleos-dou.config.walletPrivateKey "0xYourPrivateKeyHere..."

# 方式 2: 直接编辑配置文件
# 编辑 ~/.clawdbot/config.json
# 在 plugins.entries.ruleos-dou.config 下添加:
# "walletPrivateKey": "0xYourPrivateKeyHere..."
```

### 3. 验证钱包配置

```bash
# 查看钱包信息
openclaw dou wallet info

# 输出示例:
# 💼 钱包信息
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# 地址: 0xYourAddressHere...
# 余额: 10.0 ETH
# Chain ID: 801
# 当前区块: 11,991,076
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## 功能使用示例

### Token 查询功能

```bash
# 查询 Token 列表
openclaw dou token list --limit 10

# 查询特定 Token 详情
openclaw dou token info 0xaEa5b19cF31a5C263e30E8413517af369eF610a7

# 查询 Token 余额
openclaw dou token balance 0xaEa5b19cF31a5C263e30E8413517af369eF610a7

# JSON 格式输出(便于程序处理)
openclaw dou token list --json > tokens.json
```

### Token 交易功能

```bash
# 1. 买入 Token
openclaw dou token buy 0xTokenAddress 100 --max-eth 0.5
# 将买入 100 个 Token,最多支付 0.5 ETH

# 2. 卖出 Token
openclaw dou token sell 0xTokenAddress 50 --min-eth 0.1
# 将卖出 50 个 Token,至少获得 0.1 ETH

# 3. 授权 Token (交易前需要)
openclaw dou token approve 0xTokenAddress 0xExchangeAddress 1000
# 授权交易所使用您的 1000 个 Token

# 4. 转账 Token
openclaw dou token transfer 0xTokenAddress 0xRecipientAddress 10
# 转账 10 个 Token 给指定地址
```

### DOU 项目管理

```bash
# 创建 DOU 项目
openclaw dou create \
  --name "我的去中心化组织" \
  --symbol "MDO" \
  --description "这是一个专注于开源协作的 DOU" \
  --supply 1000000 \
  --treasury 0xYourTreasuryAddress \
  --treasury-percent 10

# 查询 DOU 详情
openclaw dou info MDO
```

### 话题与任务管理

```bash
# 1. 创建话题讨论
openclaw dou quest create-topic \
  --title "技术栈选型讨论" \
  --content "我们应该使用 React 还是 Vue?" \
  --tags "技术,讨论,前端"

# 2. 创建悬赏任务
openclaw dou quest create-quest \
  --title "开发登录功能" \
  --description "实现用户登录注册模块,包括邮箱验证和密码找回" \
  --reward 500 \
  --deadline 14

# 3. 评论话题
openclaw dou quest comment 1 "我认为 React 更适合我们的项目需求"

# 4. 点赞话题
openclaw dou quest like 1
```

### 治理投票

```bash
# 1. 创建提案
openclaw dou governance create-proposal \
  --title "升级智能合约至 v2.0" \
  --description "提议将核心合约升级到 v2.0 版本,增加新功能并修复已知问题" \
  --voting-period 7

# 2. 查询提案详情
openclaw dou governance proposal 1

# 3. 对提案投票
# 投赞成票
openclaw dou governance vote 1 yes --reason "我支持这次升级,新功能很有价值"

# 投反对票
openclaw dou governance vote 1 no --reason "需要更多时间测试,建议延后"

# 4. 查询投票权重
openclaw dou governance voting-power
# 或查询其他地址的投票权重
openclaw dou governance voting-power 0xSomeAddress

# 5. 执行已通过的提案
openclaw dou governance execute 1
```

## 实战场景

### 场景 1: 启动一个新项目

```bash
# 步骤 1: 创建 DOU 组织
openclaw dou create \
  --name "开源翻译社区" \
  --symbol "OTC" \
  --description "致力于开源文档的本地化翻译" \
  --supply 10000000

# 步骤 2: 发起第一个话题
openclaw dou quest create-topic \
  --title "欢迎加入开源翻译社区!" \
  --content "大家好,这是我们的第一个话题,欢迎讨论" \
  --tags "公告,欢迎"

# 步骤 3: 创建第一个任务
openclaw dou quest create-quest \
  --title "翻译 React 官方文档第一章" \
  --description "需要翻译 React 官方文档的入门章节" \
  --reward 1000 \
  --deadline 30
```

### 场景 2: 参与现有项目

```bash
# 步骤 1: 查看热门 Token
openclaw dou token list --limit 20

# 步骤 2: 查看感兴趣的项目详情
openclaw dou token info 0xProjectTokenAddress

# 步骤 3: 买入项目 Token
openclaw dou token buy 0xProjectTokenAddress 1000 --max-eth 1.0

# 步骤 4: 参与项目治理
openclaw dou governance voting-power  # 查看自己的投票权
openclaw dou governance proposal 5    # 查看提案
openclaw dou governance vote 5 yes --reason "我支持这个提案"
```

### 场景 3: 交易 Token

```bash
# 步骤 1: 查看 Token 价格和市场信息
openclaw dou token info 0xTokenAddress

# 步骤 2: 查看自己的余额
openclaw dou token balance 0xTokenAddress

# 步骤 3: 买入
openclaw dou token buy 0xTokenAddress 500 --max-eth 0.5

# 步骤 4: 等待价格上涨后卖出
openclaw dou token sell 0xTokenAddress 500 --min-eth 0.6
```

## 高级用法

### 批处理操作

```bash
# 创建 shell 脚本批量处理
cat > batch-vote.sh << 'EOF'
#!/bin/bash
# 对多个提案投票
for id in 1 2 3 4 5; do
  openclaw dou governance vote $id yes --reason "批量投票支持"
  sleep 2  # 避免交易过快
done
EOF

chmod +x batch-vote.sh
./batch-vote.sh
```

### JSON 输出与数据分析

```bash
# 导出所有 Token 数据
openclaw dou token list --limit 100 --json > all-tokens.json

# 使用 jq 分析数据
# 查找市值最高的 Token
jq '.items | sort_by(.marketCap | tonumber) | reverse | .[0]' all-tokens.json

# 查找 24h 涨幅最大的 Token
jq '.items | sort_by(.oneDayChange | tonumber) | reverse | .[0:5]' all-tokens.json
```

## 常见问题

### Q1: 交易失败,提示 "Gas 估算失败"

**原因**: 可能是合约地址未配置或参数错误

**解决**:
1. 检查合约地址是否在 `src/contracts/abis.ts` 中正确配置
2. 确认交易参数(金额、地址等)是否正确
3. 检查钱包余额是否足够支付 Gas

### Q2: 买入/卖出 Token 时提示 "授权不足"

**原因**: 没有授权交易所使用您的 Token

**解决**:
```bash
# 先授权足够的额度
openclaw dou token approve 0xTokenAddress 0xExchangeAddress 10000
# 然后再进行交易
openclaw dou token sell 0xTokenAddress 100 --min-eth 0.1
```

### Q3: 创建 DOU 项目时提示 "合约地址未配置"

**原因**: DOU_FACTORY 合约地址未设置

**解决**:
1. 访问 https://testnet-scan.ruleos.com 查找 DOU Factory 合约地址
2. 更新 `extensions/ruleos-dou/src/contracts/abis.ts`:
```typescript
export const CONTRACT_ADDRESSES = {
  DOU_FACTORY: '0xFactoryAddressHere',  // 填入找到的地址
  // ...
};
```

### Q4: 如何查看交易详情?

**方案**: 使用区块浏览器

```bash
# 每次交易成功后会输出交易哈希
# 复制交易哈希,访问:
# https://testnet-scan.ruleos.com/tx/0xTransactionHashHere
```

## 安全提示

⚠️ **请务必遵守以下安全规则**:

1. **私钥安全**
   - 永远不要分享您的私钥
   - 不要在公共场合显示私钥
   - 定期备份 `.wallet.json` 到安全位置

2. **交易确认**
   - 交易前仔细检查地址和金额
   - 先用小额测试,确认无误后再进行大额交易
   - 注意滑点设置,避免损失过大

3. **合约交互**
   - 只与已验证的合约交互
   - 授权额度设置合理,不要授权过多
   - 定期检查并取消不需要的授权

4. **测试网限制**
   - 当前所有功能仅在测试网可用
   - 测试网代币没有实际价值
   - 不要在主网使用相同的私钥

## 技术支持

- 文档: [OpenClaw Docs](https://docs.openclaw.ai)
- Issues: [GitHub Issues](https://github.com/openclaw/openclaw/issues)
- 社区: [GitHub Discussions](https://github.com/openclaw/openclaw/discussions)

---

**祝您使用愉快! 🚀**
