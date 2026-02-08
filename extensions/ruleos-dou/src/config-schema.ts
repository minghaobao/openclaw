import { z } from 'zod';

/**
 * RuleOS DOU 配置验证 Schema
 */
export const douConfigSchema = z.object({
  enabled: z.boolean().default(true),
  apiBaseUrl: z.string().url().default('https://dou-testnet.ruleos.com'),
  rpcUrl: z.string().url().default('https://rpc-testnet.ruleos.com'),
  chainId: z.number().int().positive().default(801),
  walletPrivateKey: z.string().optional(),
  walletPath: z.string().optional(),
  monitorIntervalMs: z.number().int().positive().default(60000),
  faucetUrl: z.string().url().optional(),
  authTtlSeconds: z.number().int().positive().default(3600),
});

export type DouConfigSchema = z.infer<typeof douConfigSchema>;
