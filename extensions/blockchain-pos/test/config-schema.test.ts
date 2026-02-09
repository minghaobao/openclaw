import { describe, it, expect } from 'vitest';
import { BlockchainConfigSchema, DEFAULT_BLOCKCHAIN_CONFIG } from '../src/config-schema.js';

describe('BlockchainConfigSchema', () => {
  it('应该使用默认值解析空配置', () => {
    const result = BlockchainConfigSchema.parse({});

    expect(result.enabled).toBe(true);
    expect(result.rpcUrl).toBe('http://localhost:18545');
    expect(result.chainId).toBe(18789);
  });

  it('应该正确解析完整配置', () => {
    const config = {
      enabled: true,
      rpcUrl: 'http://localhost:8545',
      chainId: 1,
      wallet: {
        privateKey: '0x1234567890abcdef',
        address: '0xabcdef1234567890'
      },
      wallets: {
        masterKey: 'master-key',
        defaultActorRole: 'admin'
      },
      staking: {
        contractAddress: '0x123456',
        minStakeAmount: '10'
      }
    };

    const result = BlockchainConfigSchema.parse(config);

    expect(result.enabled).toBe(true);
    expect(result.rpcUrl).toBe('http://localhost:8545');
    expect(result.chainId).toBe(1);
    expect(result.wallet?.privateKey).toBe('0x1234567890abcdef');
    expect(result.wallets?.defaultActorRole).toBe('admin');
    expect(result.staking?.minStakeAmount).toBe('10');
  });

  it('应该拒绝无效的配置', () => {
    const invalidConfig = {
      enabled: 'yes', // 应该是boolean
      chainId: '123'  // 应该是number
    };

    expect(() => BlockchainConfigSchema.parse(invalidConfig)).toThrow();
  });

  it('默认配置应该通过Schema验证', () => {
    const result = BlockchainConfigSchema.parse(DEFAULT_BLOCKCHAIN_CONFIG);

    expect(result).toEqual(DEFAULT_BLOCKCHAIN_CONFIG);
  });

  it('应该正确处理可选字段', () => {
    const minimalConfig = {
      enabled: true,
      rpcUrl: 'http://localhost:18545',
      chainId: 18789
    };

    const result = BlockchainConfigSchema.parse(minimalConfig);

    expect(result.wallet).toBeUndefined();
    expect(result.staking).toBeUndefined();
  });
});
