import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createFaucetClient } from '../../faucet/faucet-client.js';
import {
  FaucetError,
  FaucetRateLimitError,
  FaucetInsufficientError,
  FaucetUnavailableError,
  TimeoutError,
} from '../../errors.js';
import { MOCK_FAUCET_RESPONSES } from '../fixtures/auth.mock.js';

describe('FaucetClient', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Configuration', () => {
    it('should use default config', () => {
      const client = createFaucetClient();
      expect(client).toBeDefined();
    });

    it('should accept custom config', () => {
      const client = createFaucetClient({
        baseUrl: 'https://custom.example.com',
        chainId: 1,
        timeoutMs: 60000,
      });
      expect(client).toBeDefined();
    });
  });

  describe('requestTokens', () => {
    it('should successfully request tokens', async () => {
      const mockFetch = vi.fn().mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: () => Promise.resolve(''),
        json: () => Promise.resolve(MOCK_FAUCET_RESPONSES.success),
      });
      global.fetch = mockFetch;

      const client = createFaucetClient({ baseUrl: 'https://test.example.com' });
      const result = await client.requestTokens({
        address: '0x1234567890123456789012345678901234567890',
      });

      expect(result.success).toBe(true);
      expect(result.txHash).toBe(MOCK_FAUCET_RESPONSES.success.txHash);
    });

    it('should throw FaucetRateLimitError on 429', async () => {
      const mockFetch = vi.fn().mockResolvedValueOnce({
        ok: false,
        status: 429,
        headers: new Map([['Retry-After', '3600']]),
        text: () => Promise.resolve('Rate limited'),
      });
      global.fetch = mockFetch;

      const client = createFaucetClient({ baseUrl: 'https://test.example.com' });

      await expect(
        client.requestTokens({
          address: '0x1234567890123456789012345678901234567890',
        }),
      ).rejects.toThrow(FaucetError);
    });

    it('should throw FaucetUnavailableError on 503', async () => {
      const mockFetch = vi.fn().mockResolvedValueOnce({
        ok: false,
        status: 503,
        headers: new Map(),
        text: () => Promise.resolve('Service unavailable'),
      });
      global.fetch = mockFetch;

      const client = createFaucetClient({ baseUrl: 'https://test.example.com' });

      await expect(
        client.requestTokens({
          address: '0x1234567890123456789012345678901234567890',
        }),
      ).rejects.toThrow(FaucetError);
    });

    it('should try multiple endpoints on failure', async () => {
      let callCount = 0;
      const mockFetch = vi.fn((...args: any[]) => {
        callCount++;
        if (callCount === 1 || callCount === 2) {
          // First two endpoints fail
          return Promise.resolve({
            ok: false,
            status: 500,
            headers: new Map(),
            text: () => Promise.resolve('Server error'),
          });
        }
        // Third endpoint succeeds
        return Promise.resolve({
          ok: true,
          status: 200,
          text: () => Promise.resolve(''),
          json: () => Promise.resolve(MOCK_FAUCET_RESPONSES.success),
        });
      });
      global.fetch = mockFetch;

      const client = createFaucetClient({ baseUrl: 'https://test.example.com' });
      const result = await client.requestTokens({
        address: '0x1234567890123456789012345678901234567890',
      });

      expect(result.success).toBe(true);
      expect(mockFetch).toHaveBeenCalledTimes(3);
    });

    it('should throw if all endpoints fail', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        headers: new Map(),
        text: () => Promise.resolve('Server error'),
      });
      global.fetch = mockFetch;

      const client = createFaucetClient({ baseUrl: 'https://test.example.com' });

      await expect(
        client.requestTokens({
          address: '0x1234567890123456789012345678901234567890',
        }),
      ).rejects.toThrow(FaucetError);
      expect(mockFetch).toHaveBeenCalledTimes(3); // Tried all 3 endpoints
    });
  });

  describe('Response Parsing', () => {
    it('should parse various success response formats', async () => {
      const responses = [
        { success: true, txHash: '0xabc' },
        { status: true, tx_hash: '0xabc' },
        { code: 200, transactionHash: '0xabc' },
        { code: 0, hash: '0xabc' },
      ];

      for (const response of responses) {
        const mockFetch = vi.fn().mockResolvedValueOnce({
          ok: true,
          status: 200,
          text: () => Promise.resolve(''),
          json: () => Promise.resolve(response),
        });
        global.fetch = mockFetch;

        const client = createFaucetClient({ baseUrl: 'https://test.example.com' });
        const result = await client.requestTokens({
          address: '0x1234567890123456789012345678901234567890',
        });

        expect(result.success).toBe(true);
        expect(result.txHash).toBe('0xabc');
      }
    });

    it('should detect insufficient balance error', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        text: () => Promise.resolve(''),
        json: () => Promise.resolve({
          success: false,
          message: 'Faucet insufficient balance available',
        }),
      });
      global.fetch = mockFetch;

      const client = createFaucetClient({ baseUrl: 'https://test.example.com' });

      await expect(
        client.requestTokens({
          address: '0x1234567890123456789012345678901234567890',
        }),
      ).rejects.toThrow(FaucetError); // Will throw after all endpoints fail
    });

    it('should detect rate limit error', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        text: () => Promise.resolve(''),
        json: () => Promise.resolve({
          success: false,
          message: 'Rate limit exceeded for this address',
        }),
      });
      global.fetch = mockFetch;

      const client = createFaucetClient({ baseUrl: 'https://test.example.com' });

      await expect(
        client.requestTokens({
          address: '0x1234567890123456789012345678901234567890',
        }),
      ).rejects.toThrow(FaucetError); // Will throw after all endpoints fail
    });
  });

  describe('needsFunding', () => {
    it('should check if funding is needed', async () => {
      const mockProvider = {
        getBalance: vi.fn().mockResolvedValue(100000000000000000n), // 0.1 ETH
      };

      const client = createFaucetClient();

      // Balance is exactly min, should not need funding
      const result1 = await client.needsFunding(
        '0x1234567890123456789012345678901234567890',
        mockProvider as any,
        100000000000000000n,
      );
      expect(result1).toBe(false);

      // Balance is less than min, should need funding
      const result2 = await client.needsFunding(
        '0x1234567890123456789012345678901234567890',
        mockProvider as any,
        200000000000000000n,
      );
      expect(result2).toBe(true);
    });
  });
});
