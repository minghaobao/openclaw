/**
 * DOU CLI 命令辅助函数
 */

import type { DouConfig } from '../types.js';
import type { DouApiClient } from '../client/api-client.js';
import { createWalletProvider } from '../wallet/provider.js';
import { createDOUResolver } from '../contracts/dou-resolver.js';
import type { DOUContracts } from '../contracts/abis.js';

/**
 * 解析 DOU 合约地址
 *
 * @param douCodeOrToken DOU code 或 Token 地址
 * @param config 配置
 * @param client API 客户端
 * @returns DOU 合约地址结构
 */
export async function resolveDOUContracts(
  douCodeOrToken: string,
  config: DouConfig,
  client: DouApiClient,
): Promise<DOUContracts> {
  const walletProvider = config.walletPrivateKey
    ? createWalletProvider(config)
    : undefined;

  const resolver = createDOUResolver(client, walletProvider);

  // [LOG] 🔍 正在解析 DOU 合约地址: ${douCodeOrToken}

  const contracts = await resolver.resolveContracts(douCodeOrToken);

  if (!contracts) {
    throw new Error(
      `❌ 无法解析 DOU 合约地址!\n\n` +
        `请检查:\n` +
        `1. DOU code 或 Token 地址是否正确\n` +
        `2. API 服务是否可用\n` +
        `3. 钱包配置是否正确 (链上查询需要)\n\n` +
        `提示: 使用 "openclaw dou info <code>" 查看 DOU 详情`,
    );
  }

  // 验证关键合约地址
  if (!contracts.governance) {
    // warn('⚠️  未找到 Governance 合约地址');
  }

  if (!contracts.quest) {
    // warn('⚠️  未找到 Quest 合约地址');
  }

  // [LOG] ✅ 成功解析 DOU 合约:
  // [LOG]    Token: ${contracts.token}
  if (contracts.governance) // [LOG]    Governance: ${contracts.governance}
  if (contracts.quest) // [LOG]    Quest: ${contracts.quest}
  if (contracts.committee) // [LOG]    Committee: ${contracts.committee}

  return contracts;
}

/**
 * 从选项中提取 DOU 参数
 *
 * 支持以下方式:
 * - --dou <code>  (DOU code)
 * - --token <address>  (Token 地址)
 * - 从环境变量读取
 */
export function extractDOUParam(options: any): string | null {
  // 优先使用 --dou 参数
  if (options.dou) {
    return options.dou;
  }

  // 其次使用 --token 参数
  if (options.token) {
    return options.token;
  }

  // 从环境变量读取
  if (process.env.DOU_CODE) {
    return process.env.DOU_CODE;
  }

  return null;
}

/**
 * 确保 DOU 参数存在,否则抛出错误
 */
export function requireDOUParam(options: any): string {
  const douParam = extractDOUParam(options);

  if (!douParam) {
    throw new Error(
      `❌ 缺少 DOU 参数!\n\n` +
        `此命令需要指定 DOU 组织:\n` +
        `  --dou <code>       使用 DOU code (例如: BTL73HF)\n` +
        `  --token <address>  使用 Token 地址\n\n` +
        `或设置环境变量:\n` +
        `  export DOU_CODE=<code>\n\n` +
        `查找 DOU code:\n` +
        `  openclaw dou token list    # 查看所有 Token\n` +
        `  openclaw dou info <code>   # 查看 DOU 详情`,
    );
  }

  return douParam;
}
