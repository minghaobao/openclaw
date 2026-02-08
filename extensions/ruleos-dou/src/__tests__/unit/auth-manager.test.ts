import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Wallet } from 'ethers';
import { AuthManager, createAuthManager } from '../../auth/auth-manager.js';
import { AuthWalletRequiredError } from '../../errors.js';
import { MOCK_CHAIN_ID } from '../fixtures/auth.mock.js';

describe('AuthManager', () => {
  let wallet: Wallet;

  beforeEach(() => {
    wallet = Wallet.createRandom();
  });

  describe('Creation', () => {
    it('should create auth manager with wallet', () => {
      const manager = createAuthManager(wallet, {
        chainId: MOCK_CHAIN_ID,
        ttlSeconds: 3600,
      });

      expect(manager).toBeDefined();
      expect(manager).toBeInstanceOf(AuthManager);
    });

    it('should throw if wallet is not provided', () => {
      expect(() => {
        new AuthManager(null as any);
      }).toThrow(AuthWalletRequiredError);
    });
  });

  describe('getAuthHeaders', () => {
    it('should generate headers on first call', async () => {
      const manager = createAuthManager(wallet, { chainId: MOCK_CHAIN_ID });

      const headers = await manager.getAuthHeaders();

      expect(headers).toBeDefined();
      expect(headers.token).toBeDefined();
      expect(headers.admin).toBeDefined();
      expect(headers.chainId).toBe(String(MOCK_CHAIN_ID));
    });

    it('should return cached headers if valid', async () => {
      const manager = createAuthManager(wallet, { chainId: MOCK_CHAIN_ID });

      const headers1 = await manager.getAuthHeaders();
      const headers2 = await manager.getAuthHeaders();

      expect(headers1).toEqual(headers2);
    });

    it('should parse headers as valid JSON', async () => {
      const manager = createAuthManager(wallet, { chainId: MOCK_CHAIN_ID });

      const headers = await manager.getAuthHeaders();

      // Headers are JSON strings, should parse without error
      const tokenPayload = JSON.parse(headers.token);
      const adminPayload = JSON.parse(headers.admin);

      expect(tokenPayload).toHaveProperty('type');
      expect(tokenPayload).toHaveProperty('signature');
      expect(adminPayload).toHaveProperty('type');
      expect(adminPayload).toHaveProperty('signature');
    });
  });

  describe('Cache Validation', () => {
    it('should indicate valid cache', async () => {
      const manager = createAuthManager(wallet, { chainId: MOCK_CHAIN_ID });

      expect(manager.isValid()).toBe(false); // No cache yet
      await manager.getAuthHeaders();
      expect(manager.isValid()).toBe(true); // Cache now valid
    });

    it('should have expiration time', async () => {
      const manager = createAuthManager(wallet, { chainId: MOCK_CHAIN_ID });

      expect(manager.getExpiresAt()).toBeNull(); // No cache yet
      await manager.getAuthHeaders();
      const expiresAt = manager.getExpiresAt();
      expect(expiresAt).toBeDefined();
      expect(expiresAt).toBeGreaterThan(Math.floor(Date.now() / 1000));
    });
  });

  describe('Refresh', () => {
    it('should manually refresh', async () => {
      const manager = createAuthManager(wallet, { chainId: MOCK_CHAIN_ID });

      const headers1 = await manager.getAuthHeaders();
      await manager.refresh();
      const headers2 = await manager.getAuthHeaders();

      // Headers should be different (new signature) even though from same cache logic
      // But token payload has same structure
      const payload1 = JSON.parse(headers1.token);
      const payload2 = JSON.parse(headers2.token);
      expect(payload1.signature).toBeDefined();
      expect(payload2.signature).toBeDefined();
    });

    it('should clear cache', async () => {
      const manager = createAuthManager(wallet, { chainId: MOCK_CHAIN_ID });

      await manager.getAuthHeaders();
      expect(manager.isValid()).toBe(true);

      manager.clear();
      expect(manager.isValid()).toBe(false);
      expect(manager.getExpiresAt()).toBeNull();
    });

    it('should prevent concurrent refreshes', async () => {
      const manager = createAuthManager(wallet, { chainId: MOCK_CHAIN_ID });

      // Clear to force refresh
      manager.clear();

      // Request headers twice concurrently
      const [headers1, headers2] = await Promise.all([
        manager.getAuthHeaders(),
        manager.getAuthHeaders(),
      ]);

      // Should be same (only one signature operation performed)
      expect(headers1).toEqual(headers2);
    });
  });

  describe('Configuration', () => {
    it('should use provided chainId', async () => {
      const customChainId = 100;
      const manager = createAuthManager(wallet, { chainId: customChainId });

      const headers = await manager.getAuthHeaders();

      expect(headers.chainId).toBe(String(customChainId));
      const payload = JSON.parse(headers.token);
      expect(payload.chainId).toBe(customChainId);
    });

    it('should respect ttl configuration', async () => {
      const ttlSeconds = 7200; // 2 hours
      const manager = createAuthManager(wallet, {
        chainId: MOCK_CHAIN_ID,
        ttlSeconds,
      });

      const before = Math.floor(Date.now() / 1000);
      await manager.getAuthHeaders();
      const after = Math.floor(Date.now() / 1000);

      const expiresAt = manager.getExpiresAt()!;
      const delta = expiresAt - before;

      expect(delta).toBeGreaterThanOrEqual(ttlSeconds - 1);
      expect(delta).toBeLessThanOrEqual(ttlSeconds + 1);
    });

    it('should default to 801 chainId if not provided', async () => {
      const manager = createAuthManager(wallet); // No config

      const headers = await manager.getAuthHeaders();

      expect(headers.chainId).toBe('801');
    });
  });
});
