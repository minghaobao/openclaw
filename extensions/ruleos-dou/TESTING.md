# RuleOS DOU 测试指南

这个项目包含完整的单元测试、集成测试和端到端(E2E)测试套件。

## 快速开始

### 1. 安装依赖
```bash
pnpm install
```

### 2. 运行所有测试
```bash
pnpm test
```

### 3. 指定测试类型

#### 仅运行单元测试
```bash
pnpm test:unit
```

#### 仅运行集成测试
```bash
pnpm test:integration
```

#### 运行 E2E 测试（需要 testnet 环境）
```bash
pnpm test:e2e
```

#### 运行 E2E 测试并使用真实网络（需要配置钱包）
```bash
LIVE=1 pnpm test:live
```

### 4. 生成测试覆盖率报告
```bash
pnpm test:coverage
```

## 测试环境配置

### 单元测试和集成测试
这些测试使用 mock 数据，无需任何配置即可运行。

### E2E 测试

#### 基础 E2E 测试（不使用真实资金）
```bash
pnpm test:e2e
```

#### 实时 E2E 测试（使用真实网络和测试钱包）

1. **创建测试钱包配置**
```bash
cat > .test-wallet.json << 'EOF'
{
  "address": "0x...",
  "privateKey": "0x...",
  "mnemonic": "..."
}
EOF
```

2. **配置环境变量**
```bash
export RULEOS_DOU_RPC_URL="https://rpc-testnet.ruleos.com"
export RULEOS_DOU_API_BASE="https://dou-testnet.ruleos.com"
export RULEOS_DOU_WALLET_PATH=".test-wallet.json"
export RULEOS_DOU_CHAIN_ID="801"
```

3. **运行实时测试**
```bash
LIVE=1 pnpm test:live
```

## 测试结构

```
src/__tests__/
├── fixtures/              # Mock 数据和固定值
│   ├── api.mock.ts       # API 响应 mock
│   └── wallet.mock.ts    # 钱包相关 mock
├── unit/                 # 单元测试
│   ├── config.test.ts
│   └── api-client.test.ts
├── integration/          # 集成测试
│   ├── wallet-operations.test.ts
│   └── dou-creation-flow.test.ts
└── e2e/                  # 端到端测试
    ├── token-operations.e2e.ts
    ├── dou-creation.e2e.ts
    └── contract-interactions.e2e.ts
```

## 各测试类型说明

### 单元测试 (`unit/`)
- **目的**: 测试单个模块的功能
- **运行环境**: 无需外部服务
- **耗时**: 快速（< 1 秒）
- **示例**:
  - `config.test.ts` - 配置解析和验证
  - `api-client.test.ts` - API 客户端（使用 fetch mock）

### 集成测试 (`integration/`)
- **目的**: 测试多个模块之间的交互
- **运行环境**: 无需外部服务，使用 mock provider
- **耗时**: 快速（< 5 秒）
- **示例**:
  - `wallet-operations.test.ts` - 钱包操作（余额、交易等）
  - `dou-creation-flow.test.ts` - DOU 创建完整流程

### E2E 测试 (`e2e/`)
- **目的**: 测试整个应用流程，包括真实网络交互
- **运行环境**: 需要访问 testnet RPC 和 API
- **耗时**: 较慢（30-120 秒）
- **示例**:
  - `token-operations.e2e.ts` - Token 查询和钱包操作
  - `dou-creation.e2e.ts` - 完整的 DOU 创建流程
  - `contract-interactions.e2e.ts` - 智能合约交互

## 测试覆盖范围

### ✅ 已覆盖的功能
- [x] 配置解析和验证 (Zod schema)
- [x] API 客户端 (所有主要端点的 mock 测试)
- [x] 钱包操作 (余额查询、交易等)
- [x] DOU 创建完整流程 (pre -> transfer -> launch)
- [x] 错误处理和异常路径
- [x] 网络错误和超时
- [x] Token 查询和详情
- [x] 智能合约交互 (ERC20, Governance)

### 🚧 部分覆盖的功能
- [ ] 高级治理操作 (需要实际合约部署)
- [ ] 复杂的合约场景
- [ ] 并发操作的极限情况

## 运行特定测试

### 按文件运行
```bash
pnpm test config.test.ts
pnpm test dou-creation.e2e.ts
```

### 按测试名运行
```bash
pnpm test -t "should query token list"
pnpm test -t "DOU Creation"
```

### 监视模式（开发时有用）
```bash
pnpm test:watch
```

## 常见问题

### Q: E2E 测试需要真实资金吗？
**A**: 大部分 E2E 测试只是查询信息，无需交易。但完整的 DOU 创建流程需要转账，这会消耗一些 testnet ETH。使用水龙头获取免费 testnet ETH：https://testnet-faucet.ruleos.com/

### Q: 如何跳过某些测试？
**A**: 使用 `.skip`:
```typescript
it.skip('should do something expensive', () => {
  // This test will be skipped
});
```

### Q: 如何调试失败的测试？
**A**:
1. 运行单个测试文件
2. 添加 `console.log()` 输出
3. 使用 `--inspect-brk` 连接调试器

```bash
node --inspect-brk ./node_modules/vitest/vitest.mjs run dou-creation-flow.test.ts
```

### Q: testnet 连接超时怎么办？
**A**: 检查：
1. 网络连接
2. RPC URL 是否正确
3. 防火墙或代理设置
4. 尝试不同的 RPC 节点

## 覆盖率目标

当前目标: **70%+**

```bash
# 生成覆盖率报告
pnpm test:coverage

# 报告会生成在 coverage/ 目录
# 打开 coverage/index.html 查看详细报告
```

## CI/CD 集成

在 GitHub Actions 中运行测试：

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'pnpm'
      - run: pnpm install
      - run: pnpm test
      - run: pnpm test:coverage
      - uses: codecov/codecov-action@v3
```

## 性能基准

| 测试类型 | 数量 | 耗时 | 备注 |
|---------|------|------|------|
| 单元测试 | 15+ | < 2s | 快速，无网络 |
| 集成测试 | 10+ | < 5s | 快速，使用 mock |
| E2E 测试 | 8+ | 30-60s | 需要 testnet 连接 |
| **总计** | **33+** | **< 70s** | 完整测试套件 |

## 添加新测试

### 单元测试模板
```typescript
import { describe, it, expect, beforeEach } from 'vitest';

describe('MyFeature', () => {
  beforeEach(() => {
    // Setup
  });

  it('should do something', () => {
    // Arrange
    const input = 'test';

    // Act
    const result = myFunction(input);

    // Assert
    expect(result).toBe('expected');
  });
});
```

### E2E 测试模板
```typescript
import { describe, it, expect, skip } from 'vitest';

const isLiveTest = process.env.LIVE === '1';
const testFn = isLiveTest ? describe : skip;

testFn('MyE2EFeature', () => {
  it('should work end to end', async () => {
    // Real network test
  });
});
```

## 更多资源

- [Vitest 文档](https://vitest.dev/)
- [ethers.js 文档](https://docs.ethers.org/)
- [项目源代码](src/)
