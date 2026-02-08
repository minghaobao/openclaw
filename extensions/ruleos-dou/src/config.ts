import { douConfigSchema, type DouConfigSchema } from './config-schema.js';
import type { DouConfig } from './types.js';

/**
 * 解析和验证 DOU 配置
 */
export const resolveDouConfig = (pluginConfig: unknown): DouConfig => {
  const parsed = douConfigSchema.parse(pluginConfig ?? {});

  return {
    enabled: parsed.enabled,
    apiBaseUrl: parsed.apiBaseUrl,
    rpcUrl: parsed.rpcUrl,
    chainId: parsed.chainId,
    walletPrivateKey: parsed.walletPrivateKey,
    walletPath: parsed.walletPath,
    monitorIntervalMs: parsed.monitorIntervalMs,
    faucetUrl: parsed.faucetUrl,
    authTtlSeconds: parsed.authTtlSeconds,
  };
};

/**
 * 从环境变量解析配置
 */
export const parseConfig = (): DouConfig => {
  return resolveDouConfig({
    enabled: process.env.RULEOS_DOU_ENABLED !== 'false',
    apiBaseUrl: process.env.RULEOS_DOU_API_BASE,
    rpcUrl: process.env.RULEOS_DOU_RPC_URL,
    chainId: process.env.RULEOS_DOU_CHAIN_ID ? Number(process.env.RULEOS_DOU_CHAIN_ID) : undefined,
    walletPrivateKey: process.env.WALLET_PRIVATE_KEY,
    walletPath: process.env.RULEOS_DOU_WALLET_PATH,
    monitorIntervalMs: process.env.RULEOS_DOU_MONITOR_INTERVAL
      ? Number(process.env.RULEOS_DOU_MONITOR_INTERVAL)
      : undefined,
    faucetUrl: process.env.RULEOS_DOU_FAUCET_URL,
    authTtlSeconds: process.env.RULEOS_DOU_AUTH_TTL_SECONDS
      ? Number(process.env.RULEOS_DOU_AUTH_TTL_SECONDS)
      : undefined,
  });
};

/**
 * 获取默认配置
 */
export const getDefaultConfig = (): DouConfig => {
  return {
    enabled: true,
    apiBaseUrl: 'https://dou-testnet.ruleos.com',
    rpcUrl: 'https://rpc-testnet.ruleos.com',
    chainId: 801,
    monitorIntervalMs: 60000,
  };
};
