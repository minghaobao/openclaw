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
    chainId: parsed.chainId,
    walletPrivateKey: parsed.walletPrivateKey,
    monitorIntervalMs: parsed.monitorIntervalMs,
  };
};

/**
 * 获取默认配置
 */
export const getDefaultConfig = (): DouConfig => {
  return {
    enabled: true,
    apiBaseUrl: 'https://dou-testnet.ruleos.com',
    chainId: 801,
    monitorIntervalMs: 60000,
  };
};
