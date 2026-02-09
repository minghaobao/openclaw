import { describe, it, expect } from 'vitest';
import { BlockchainConfigSchema } from '../src/config-schema.js';

describe('POS配置', () => {
  it('默认值应可解析', () => {
    const result = BlockchainConfigSchema.parse({ pos: {} });
    expect(result.pos?.chainId).toBe('openclaw-pos-1');
    expect(result.pos?.role).toBe('validator');
  });

  it('应解析完整POS配置', () => {
    const config = {
      pos: {
        chainId: 'chain-x',
        networkId: 'net-x',
        role: 'sentry',
        composeFile: 'docker-compose.pos.yml',
        dataDir: '/data/pos',
        minValidators: 5
      }
    };

    const result = BlockchainConfigSchema.parse(config);
    expect(result.pos?.chainId).toBe('chain-x');
    expect(result.pos?.role).toBe('sentry');
    expect(result.pos?.minValidators).toBe(5);
  });
});
