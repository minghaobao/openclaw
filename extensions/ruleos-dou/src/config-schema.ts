import { z } from 'zod';

/**
 * RuleOS DOU 配置验证 Schema
 */
export const douConfigSchema = z.object({
  enabled: z.boolean().default(true),
  apiBaseUrl: z.string().url().default('https://dou-testnet.ruleos.com'),
  chainId: z.number().int().positive().default(801),
  walletPrivateKey: z.string().optional(),
  monitorIntervalMs: z.number().int().positive().default(60000),
});

export type DouConfigSchema = z.infer<typeof douConfigSchema>;
