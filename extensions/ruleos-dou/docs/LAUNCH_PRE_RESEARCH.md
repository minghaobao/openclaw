# launch/pre 接口研究

**接口**: `POST https://dou-testnet.ruleos.com/api/v1/organization/token/launch/pre`  
**预期流程**: 返回 `receiveAddress` → 向该地址转 **10 ETH** → 后台自动发射 DOU（约几分钟）

---

## 1. 接口约定（设计意图）

- **请求**: POST，JSON body 需包含 `tokenName`、`tokenSymbol`、`chainId`；服务端需识别“已连接钱包”或已登录用户。
- **成功响应**: 返回 `receiveAddress`（及可能其它字段）。用户向该地址转 10 ETH 后，后台代为部署 DOU。
- **后续**: 用户仅需完成一笔 10 ETH 转账，无需自行部署合约或与 Factory 交互。

---

## 2. 实测结果（编程调用、无浏览器）

在**无浏览器、无页面会话**的前提下，用脚本直接调用接口，结果如下。

| 请求方式 | HTTP 状态 | 业务码 / 说明 |
|----------|------------|----------------|
| 仅 body：tokenName, tokenSymbol, chainId | 200 | 2001 — "Please login or connect your wallet" |
| 同上 + Referer & Origin（模拟 /deploy 页面） | 200 | 2001 — "Please login or connect your wallet" |
| body 含 walletAddress, address, message, signature + X-Wallet-Address, X-Wallet-Signature | 200 | **500 — "Internal Error"**（服务端处理签名/校验时报错） |
| 与扩展 `launchPre` 完全一致（含 token、User-Agent、Referer、X-Wallet-*） | 200 | 500 — "Internal Error" |
| 先 GET /deploy 取 Cookie，再带 Cookie 调 launch/pre | 200 | 2001；且 GET /deploy 未返回 Set-Cookie（cookieLength 0） |
| 先调 `/api/v1/auth/login` 再 Bearer 调 launch/pre | auth/login → **404 Not Found** | 无法取得 token |
| 先调 `/api/v1/user/login` (address, signature, message) 再 Bearer | user/login → 200，**code 201 "Error Params"**，无 token | 无法取得 token |

结论：

- 服务端**强制要求**“已登录或已连接钱包”；未满足时统一为 **2001**。
- 仅带“钱包地址 + 签名”请求时，会走到服务端逻辑但报 **500 Internal Error**，说明要么消息/签名格式与后端预期不一致，要么后端对“编程式”请求有额外校验。
- **auth/login** 不存在（404），**user/login** 存在但当前尝试的多种参数组合均返回 201 "Error Params"，无法拿到 token；**Cookie** 在仅 GET /deploy 时未下发，无法仅靠一次 GET 建立会话。

因此：在**不打开浏览器、不进行页面内“连接钱包”**的前提下，目前**无法稳定通过编程获得 `receiveAddress`**。

---

## 3. 推荐用法

### 方式 A：浏览器内使用（与 deploy 页面一致）

1. 打开 https://dou-testnet.ruleos.com/deploy  
2. 在页面中连接钱包（MetaMask 等）  
3. 填写 Token 名称、符号等，按页面提示操作  
4. 页面会调用 `launch/pre` 拿到 `receiveAddress`，再引导你向该地址转 10 ETH；后台收到款后发射 DOU  

此方式下，“登录/连接钱包”由前端与后端会话完成，接口会正常返回 `receiveAddress`。

### 方式 B：纯编程、不依赖浏览器（已验证可行）

使用**智能合约流程**，不依赖 launch/pre 接口：

1. 部署 Token 合约（字节码中接收地址改为自己的钱包）  
2. 对该 Token 调用 `approve(factoryAddress, maxUint256)`  
3. 使用 FairLaunch Factory 的 createFairLaunch calldata（Token 地址替换为刚部署的地址）调用 Factory  

参考脚本：**`final-create-dou-via-contract.ts`**（已在本仓库多次跑通）。

---

## 4. 扩展中的 `openclaw dou deploy` 与 launch/pre

- 扩展已实现：调用 `launchPre`（即 `launch/pre`）→ 若得到 `receiveAddress` → 转 10 ETH（默认）→ 可选轮询组织列表等待创建完成。
- 在**无浏览器会话**的环境下，`launch/pre` 目前会返回 2001 或 500，因此 `openclaw dou deploy` 在此场景下会失败；若未来后端开放“编程式”认证（例如正确的 user/login 参数或专用 API Key），只需在扩展中调整 `launchPre` 的请求（含登录步骤或头信息）即可复用同一套“转 10 ETH + 轮询”逻辑。

---

## 5. 测试脚本

- **test-launch-pre-now.ts**：集中测试多种 launch/pre 调用方式（无认证、Referer、Cookie、X-Wallet-*、auth/login、user/login）。  
- **test-user-login.ts**：测试 user/login 多种参数组合，当前均返回 201 "Error Params"。

运行示例（需存在 `.test-wallet.json`）：

```bash
cd extensions/ruleos-dou
node --import tsx test-launch-pre-now.ts
```

---

**总结**：  
- **launch/pre 的设计流程**是：接口返回 `receiveAddress` → 用户转 10 ETH → 后台发射 DOU。  
- **当前后端**在无浏览器会话时要求登录/连接钱包，且编程式带签名请求会 500；因此要“再次研究”并**稳定使用**该流程时，要么在浏览器内按 deploy 页面操作，要么改用**智能合约方式**（`final-create-dou-via-contract.ts`）。
