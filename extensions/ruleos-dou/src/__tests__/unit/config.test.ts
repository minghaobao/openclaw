import { describe, it, expect, beforeEach } from 'vitest';
import { parseConfig } from '../../config';

describe('Config', () => {
  describe('parseConfig', () => {
    beforeEach(() => {
      process.env = {
        ...process.env,
        RULEOS_DOU_RPC_URL: 'https://rpc-testnet.ruleos.com',
        RULEOS_DOU_CHAIN_ID: '801',
        RULEOS_DOU_API_BASE: 'https://dou-testnet.ruleos.com',
      };
    });

    it('should parse valid config from environment variables', () => {
      const config = parseConfig();
      expect(config).toBeDefined();
      expect(config.rpcUrl).toBe('https://rpc-testnet.ruleos.com');
      expect(config.chainId).toBe(801);
      expect(config.apiBaseUrl).toBe('https://dou-testnet.ruleos.com');
    });

    it('should use default values when env vars are not set', () => {
      delete process.env.RULEOS_DOU_RPC_URL;
      delete process.env.RULEOS_DOU_CHAIN_ID;
      delete process.env.RULEOS_DOU_API_BASE;

      const config = parseConfig();
      expect(config.chainId).toBe(801); // testnet default
    });

    it('should throw error for invalid chainId', () => {
      process.env.RULEOS_DOU_CHAIN_ID = 'invalid';
      expect(() => parseConfig()).toThrow();
    });

    it('should throw error for invalid URL format', () => {
      process.env.RULEOS_DOU_RPC_URL = 'not-a-valid-url';
      expect(() => parseConfig()).toThrow();
    });

    it('should validate required fields', () => {
      process.env.RULEOS_DOU_RPC_URL = '';
      expect(() => parseConfig()).toThrow();
    });

    it('should handle optional wallet path', () => {
      process.env.RULEOS_DOU_WALLET_PATH = '/path/to/wallet.json';
      const config = parseConfig();
      expect(config.walletPath).toBe('/path/to/wallet.json');
    });
  });
});
