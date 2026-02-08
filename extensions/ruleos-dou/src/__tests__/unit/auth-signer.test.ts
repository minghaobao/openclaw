import { describe, it, expect } from 'vitest';
import { Wallet, verifyMessage } from 'ethers';
import { buildSignMessage, computeExpireTime, signAuthMessage } from '../../auth/signer.js';
import { MOCK_CHAIN_ID } from '../fixtures/auth.mock.js';

describe('Auth Signer', () => {
  describe('buildSignMessage', () => {
    it('should format message correctly', () => {
      const message = buildSignMessage({
        chainId: 801,
        address: '0x1234567890123456789012345678901234567890',
        expireTime: 1999999999,
      });

      expect(message).toBe('801-0x1234567890123456789012345678901234567890-1999999999');
    });

    it('should lowercase address', () => {
      const message = buildSignMessage({
        chainId: 801,
        address: '0xABCD567890123456789012345678901234567890',
        expireTime: 1999999999,
      });

      expect(message).toContain('0xabcd');
    });
  });

  describe('computeExpireTime', () => {
    it('should compute future timestamp', () => {
      const now = Math.floor(Date.now() / 1000);
      const expireTime = computeExpireTime(3600);

      expect(expireTime).toBeGreaterThan(now);
      expect(expireTime - now).toBeLessThanOrEqual(3601);
      expect(expireTime - now).toBeGreaterThanOrEqual(3599);
    });
  });

  describe('signAuthMessage', () => {
    it('should generate valid signature', async () => {
      const wallet = Wallet.createRandom();
      const params = {
        chainId: MOCK_CHAIN_ID,
        address: wallet.address,
        expireTime: 1999999999,
      };

      const result = await signAuthMessage(wallet, params);

      expect(result.address).toBe(wallet.address);
      expect(result.signature).toMatch(/^0x[0-9a-fA-F]{130}$/);
      expect(result.message).toBe(buildSignMessage(params));
    });

    it('should produce verifiable signature', async () => {
      const wallet = Wallet.createRandom();
      const params = {
        chainId: MOCK_CHAIN_ID,
        address: wallet.address,
        expireTime: 1999999999,
      };

      const result = await signAuthMessage(wallet, params);

      // Verify the signature
      const recoveredAddress = verifyMessage(result.message, result.signature);
      expect(recoveredAddress.toLowerCase()).toBe(wallet.address.toLowerCase());
    });

    it('should throw on invalid wallet', async () => {
      const params = {
        chainId: MOCK_CHAIN_ID,
        address: '0x1234567890123456789012345678901234567890',
        expireTime: 1999999999,
      };

      await expect(signAuthMessage(null as any, params)).rejects.toThrow();
    });

    it('should include chain ID and expireTime in signature', async () => {
      const wallet = Wallet.createRandom();

      const result1 = await signAuthMessage(wallet, {
        chainId: 801,
        address: wallet.address,
        expireTime: 1999999999,
      });

      const result2 = await signAuthMessage(wallet, {
        chainId: 802,
        address: wallet.address,
        expireTime: 1999999999,
      });

      expect(result1.signature).not.toBe(result2.signature);
    });
  });
});
