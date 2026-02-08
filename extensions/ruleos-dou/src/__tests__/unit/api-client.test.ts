import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createDouApiClient } from '../../client/api-client';

describe('DOU API Client', () => {
  describe('createDouApiClient', () => {
    it('should create API client with valid config', () => {
      const client = createDouApiClient({
        enabled: true,
        apiBaseUrl: 'https://dou-testnet.ruleos.com',
        chainId: 801,
        monitorIntervalMs: 60000,
      });

      expect(client).toBeDefined();
      expect(client.listTokens).toBeDefined();
      expect(client.getTokenDetail).toBeDefined();
      expect(client.getDOUDetail).toBeDefined();
      expect(client.launchPre).toBeDefined();
      expect(client.getKlineHistory).toBeDefined();
      expect(client.listOrganizations).toBeDefined();
    });

    it('should have all required methods', () => {
      const client = createDouApiClient({
        enabled: true,
        apiBaseUrl: 'https://dou-testnet.ruleos.com',
        chainId: 801,
        monitorIntervalMs: 60000,
      });

      const methods = [
        'listTokens',
        'getTokenDetail',
        'getTokenVolume',
        'getDOUDetail',
        'listDOUTokens',
        'launchPre',
        'listOrganizations',
        'getKlineHistory',
        'getOrganizationConfig',
      ];

      methods.forEach(method => {
        expect(client[method as keyof typeof client]).toBeDefined();
        expect(typeof client[method as keyof typeof client]).toBe('function');
      });
    });

    it('should accept config with optional fields', () => {
      const client = createDouApiClient({
        enabled: true,
        apiBaseUrl: 'https://dou-testnet.ruleos.com',
        rpcUrl: 'https://rpc-testnet.ruleos.com',
        chainId: 801,
        walletPrivateKey: 'test-key',
        walletPath: '/path/to/wallet',
        monitorIntervalMs: 60000,
      });

      expect(client).toBeDefined();
    });
  });

  describe('listTokens', () => {
    it('should be callable and return a promise', async () => {
      global.fetch = vi.fn().mockResolvedValueOnce({
        ok: true,
        text: () => Promise.resolve(''),
        json: () => Promise.resolve({
          code: 200,
          msg: 'success',
          data: { tokens: [], total: 0 },
        }),
      });

      const client = createDouApiClient({
        enabled: true,
        apiBaseUrl: 'https://dou-testnet.ruleos.com',
        chainId: 801,
        monitorIntervalMs: 60000,
      });

      const result = client.listTokens({ page: 1, limit: 20 });
      expect(result instanceof Promise).toBe(true);

      await expect(result).resolves.toBeDefined();
    });
  });

  describe('launchPre', () => {
    it('should be callable with required parameters', async () => {
      global.fetch = vi.fn().mockResolvedValueOnce({
        ok: true,
        text: () => Promise.resolve(''),
        json: () => Promise.resolve({
          status: true,
          data: {
            receiveAddress: '0x' + 'a'.repeat(40),
            fee: '7200000000000000000',
          },
        }),
      });

      const client = createDouApiClient({
        enabled: true,
        apiBaseUrl: 'https://dou-testnet.ruleos.com',
        chainId: 801,
        monitorIntervalMs: 60000,
      });

      const result = client.launchPre({
        tokenName: 'TEST',
        tokenSymbol: 'TEST',
        chainId: 801,
      });

      expect(result instanceof Promise).toBe(true);
      await expect(result).resolves.toBeDefined();
    });
  });
});
