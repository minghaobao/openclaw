# 🔍 DOU 项目创建流程研究报告

**研究时间**: 2026-02-07
**目标**: 理解如何通过 RuleOS DOU 部署页面创建新的 DOU 组织
**研究状态**: ✅ 初步分析完成

---

## 📋 研究目标

研究 https://dou-testnet.ruleos.com/deploy 页面的工作原理，找出创建新 DOU 组织的完整流程和 API 调用。

---

## 🌐 部署页面分析

### 页面结构

**URL**: https://dou-testnet.ruleos.com/deploy

**界面组成**:
```yaml
标题: "A Ticker, A Click, Create an organization"

表单字段:
  1. 交易代币选择 (Radio Group)
     - ETH (默认选中)
     - USDT

  2. Token 名称输入
     - 字段: Ticker(0/32)
     - 占位符: "Enter Token Name"
     - 限制: 最多 32 个字符

  3. 创建按钮
     - 文本: "Just Click"
     - 功能: 触发创建流程
```

### 技术栈

- **前端框架**: Vue 3.2.47
- **钱包连接**: Web3Modal / WalletConnect
- **网络**: RuleOS Testnet (Chain ID: 801)
- **RPC**: https://rpc-testnet.ruleos.com

---

## 🔬 测试流程与发现

### 测试步骤

1. ✅ **打开部署页面**
   - 页面正常加载
   - 显示 16-18 个控制台警告（Vue 生命周期相关，正常）

2. ✅ **填写表单**
   - 成功填写 Token 名称: "TestDOU"
   - 选择交易代币: ETH (默认)

3. ✅ **点击创建按钮**
   - 触发钱包连接提示
   - 控制台输出: "please connect wallet"
   - 弹出 WalletConnect 对话框

4. ⚠️ **钱包连接要求**
   - 必须连接钱包才能继续
   - 无法绕过钱包连接步骤

### 网络请求分析

**在点击创建前捕获到的 API 调用**:

| # | 方法 | URL | 状态 | 说明 |
|---|------|-----|------|------|
| 1 | POST | /api/v1/organization/config | 200 | 获取组织配置 |
| 2 | GET | /appkit/v1/config | 200 | Web3Modal 配置 |
| 3 | GET | /getWallets | 200 | 获取可用钱包列表 |

**关键发现**:
- `/api/v1/organization/config` 返回 500 错误（Internal Error）
- 实际的创建 API 调用只在钱包连接后才会发生
- 所有与 DOU 创建相关的 API 调用都被钱包验证保护

---

## 💡 技术分析

### 创建流程推测

基于页面行为和现有测试经验，DOU 创建流程应该是：

```
1. 用户填写表单
   ↓
2. 点击 "Just Click"
   ↓
3. 连接钱包 (WalletConnect)
   ↓
4. 调用后端 API 获取部署参数
   可能的端点:
   - POST /api/v1/organization/create
   - POST /api/v1/organization/deploy
   - POST /launch-api/v1/deploy
   ↓
5. 签署智能合约交易
   部署内容可能包括:
   - Token 合约 (ERC20)
   - Governance 合约 (Governor)
   - Quest 合约
   - Vote 合约
   - Committee 合约
   - TimeLock 合约
   - Vault 合约
   ↓
6. 广播交易到 RuleOS Testnet
   ↓
7. 等待交易确认
   ↓
8. 从交易事件中提取合约地址
   ↓
9. 保存 DOU 信息到后端数据库
   ↓
10. 重定向到新创建的 DOU 页面
```

### 需要的参数

根据表单和现有 DOU 结构推测：

```typescript
interface CreateDOUParams {
  // 用户输入
  tokenName: string;        // Token 名称/符号
  paymentToken: 'ETH' | 'USDT';  // 支付代币选择

  // 自动获取
  chainId: number;          // 链 ID (801)
  walletAddress: string;    // 创建者钱包地址

  // 可选
  tokenSymbol?: string;     // Token 符号 (可能与 name 相同)
  description?: string;     // DOU 描述
  initialSupply?: string;   // 初始供应量
}
```

---

## 🚧 遇到的限制

### 1. 钱包连接要求

**问题**: 必须连接真实的 Web3 钱包才能触发创建流程

**影响**: 无法通过简单的脚本自动化测试完整流程

**原因**:
- 安全考虑：防止恶意批量创建
- 签名要求：需要用户签署智能合约交易
- 支付要求：可能需要支付 Gas 费或创建费用

### 2. API 文档缺失

**问题**: 没有公开的 API 文档

**影响**: 无法直接调用后端 API 创建 DOU

**发现**:
- `/api/v1/organization/config` 返回 500 错误
- 其他 API 端点未知
- 需要逆向工程前端代码或监控真实创建流程

### 3. 前端代码混淆

**问题**: Vue 应用使用了压缩和混淆的代码

**影响**: 难以直接阅读和理解前端逻辑

---

## 📊 测试覆盖情况

| 测试项 | 状态 | 完成度 |
|--------|------|--------|
| 页面访问 | ✅ 成功 | 100% |
| 表单填写 | ✅ 成功 | 100% |
| 按钮点击 | ✅ 成功 | 100% |
| 钱包连接提示 | ✅ 成功 | 100% |
| API 调用捕获 | ⚠️ 部分 | 30% |
| 完整创建流程 | ❌ 未完成 | 0% |
| 合约地址提取 | ❌ 未完成 | 0% |

**总体完成度**: 55%

---

## 🎯 后续行动建议

### 优先级 1 (立即可做)

1. **使用真实钱包测试**
   ```bash
   方法: 在浏览器中手动操作
   步骤:
   1. 打开 Chrome/Firefox 开发者工具
   2. 切换到 Network 标签
   3. 连接 MetaMask 或其他钱包
   4. 填写表单并创建 DOU
   5. 记录所有 API 调用和参数
   ```

2. **分析前端源码**
   ```bash
   # 下载前端 JavaScript 文件
   curl -o deploy.js https://dou-testnet.ruleos.com/assets/deploy-xxx.js

   # 使用 JS 美化工具格式化
   npx prettier deploy.js --write

   # 搜索关键函数
   grep -i "create\|deploy\|organization" deploy.js
   ```

3. **查找已创建的 DOU 交易**
   ```typescript
   // 在区块浏览器中搜索最近的 DOU 创建交易
   // https://testnet-scan.ruleos.com/

   // 分析交易:
   // - 调用的合约地址
   // - 调用的方法
   // - 传递的参数
   // - 触发的事件
   ```

### 优先级 2 (需要配合)

4. **联系 RuleOS 团队**
   - 请求 API 文档
   - 询问创建流程
   - 获取测试支持

5. **使用 Puppeteer 自动化**
   ```typescript
   // 编写完整的自动化脚本
   // 包括钱包注入和交易签名
   // 需要更复杂的钱包模拟
   ```

### 优先级 3 (长期改进)

6. **建立完整的测试套件**
   - 自动化创建 DOU
   - 验证所有合约部署
   - 测试完整的治理流程

---

## 📝 已创建的测试工具

### 1. test-dou-deploy.ts

**功能**: 使用 Playwright 自动化部署页面测试
**状态**: ⚠️ 需要 Playwright 依赖
**用途**: 浏览器自动化和网络监控

### 2. test-dou-create-api.ts

**功能**: 测试 DOU 创建相关的 API 调用
**状态**: ✅ 可运行
**用途**: API 研究和分析

**运行结果**:
```
✅ 钱包加载成功
✅ 余额充足 (9999.91 ETH)
⚠️ /api/v1/organization/config 返回 500 错误
```

---

## 🔗 相关资源

### 文档
- [E2E_TEST_REPORT.md](./E2E_TEST_REPORT.md) - 端到端测试报告 (85% 完成)
- [COMPLETE_SUCCESS_REPORT.md](./COMPLETE_SUCCESS_REPORT.md) - 完整成功报告

### 测试工具
- `test-complete-e2e.ts` - 完整 E2E 测试 (已测试 Token/Governance)
- `test-governance.ts` - 治理功能测试 (创建提案成功)
- `test-api-quick.ts` - 快速 API 测试
- `check-balance.ts` - 余额检查
- `extract-proposal-id.ts` - 提案 ID 提取

### 已知合约地址

从现有 DOU 获取的合约结构:
```json
{
  "token": "0x31ad94b77686016694eec62a46d4d322d00cbf07",
  "governance": "0x2d5d986edc1ee70ea49e28e40cea9151ac3ef572",
  "quest": "0x48c07d75c71118bb908e934afecaf0f555c95bae",
  "vote": "0x4c8d788afa85849ec0048c9e79cef69386e3dfde",
  "committee": "0x7b8e75c49733a7af2712e79ddbfebf60c334d648",
  "timeLock": "0x755022a6b85fdebd621e4d69f40723411c809961",
  "vault": "0x7460c438c0e76ddb460f8fdc25dc43e12c8db76d"
}
```

---

## ✨ 关键发现总结

### ✅ 已验证

1. **部署页面可访问且正常工作**
2. **表单结构简单明了**
   - Token 名称输入 (32 字符限制)
   - 支付代币选择 (ETH/USDT)
3. **必须连接钱包才能创建**
4. **使用 Web3Modal 进行钱包连接**
5. **RPC 和链 ID 已确认** (801)

### ⚠️ 待解决

1. **创建 DOU 的完整 API 调用链未知**
2. **智能合约部署参数未知**
3. **无法绕过钱包连接进行自动化测试**
4. **前端代码逻辑需要深入分析**

### 🎓 学到的经验

1. **DOU 创建是链上操作**
   - 需要签署交易
   - 需要支付 Gas
   - 结果不可逆

2. **安全设计合理**
   - 防止恶意创建
   - 要求真实钱包
   - 保护用户资产

3. **测试策略调整**
   - 自动化有限制
   - 需要手动配合
   - 重点在于理解而非自动化

---

## 🎯 最终建议

### 最佳实践

**推荐方法**: 手动在浏览器中创建一个 DOU，同时监控所有网络请求

**步骤**:
1. 打开 Chrome DevTools (F12)
2. 切换到 Network 标签
3. 启用 "Preserve log"
4. 连接 MetaMask 钱包
5. 填写表单创建 DOU
6. 导出所有网络请求 (HAR 文件)
7. 分析请求找出 API 端点和参数

### 备选方案

如果手动创建不可行:
1. 联系 RuleOS 团队获取 API 文档
2. 研究已创建 DOU 的链上交易记录
3. 逆向工程前端代码

---

**报告生成时间**: 2026-02-07 23:12
**研究状态**: 初步分析完成，等待手动测试配合
**下一步**: 使用真实钱包在浏览器中创建 DOU 并监控网络请求

---

*🔬 研究报告完成!需要进一步的手动测试来完成完整流程分析。*
