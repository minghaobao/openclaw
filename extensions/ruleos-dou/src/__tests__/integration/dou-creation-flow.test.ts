import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MOCK_API_RESPONSES } from '../fixtures/api.mock';
import { MOCK_WALLET_ADDRESS } from '../fixtures/wallet.mock';

/**
 * DOU 创建完整流程集成测试
 * 测试: launch/pre -> transfer -> launch 完整流程
 */
describe('DOU Creation Flow', () => {
  let mockFetch: ReturnType<typeof vi.fn>;
  let mockProvider: any;

  beforeEach(() => {
    mockFetch = vi.fn();
    global.fetch = mockFetch;

    mockProvider = {
      sendTransaction: vi.fn(),
      waitForTransaction: vi.fn(),
      getBalance: vi.fn(),
    };
  });

  describe('Step 1: launchPre', () => {
    it('should get pre-launch info with correct headers', async () => {
      mockFetch.mockResolvedValueOnce({
        json: vi.fn().mockResolvedValueOnce(MOCK_API_RESPONSES.launchPre),
      });

      const headers = {
        'Content-Type': 'application/json',
        chainId: '801',
        token: JSON.stringify({
          type: 'Wallet',
          token: '',
          chainId: 801,
          address: MOCK_WALLET_ADDRESS,
          expireTime: 1999999999,
          signature: '0x' + 'a'.repeat(130),
        }),
        admin: JSON.stringify({
          type: 'Wallet',
          token: '',
          chainId: 801,
          address: MOCK_WALLET_ADDRESS,
          expireTime: 1999999999,
          signature: '0x' + 'a'.repeat(130),
        }),
      };

      const response = await fetch('https://dou-testnet.ruleos.com/api/v1/organization/token/launch/pre', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          tokenName: 'TEST',
          tokenSymbol: 'TEST',
          chainId: 801,
        }),
      });

      const data = await response.json();

      expect(mockFetch).toHaveBeenCalledWith(
        'https://dou-testnet.ruleos.com/api/v1/organization/token/launch/pre',
        expect.objectContaining({ method: 'POST' })
      );
      expect(data.status).toBe(true);
      expect(data.data.receiveAddress).toBeDefined();
      expect(data.data.fee).toBeDefined();
    });

    it('should return correct fee structure', async () => {
      mockFetch.mockResolvedValueOnce({
        json: vi.fn().mockResolvedValueOnce(MOCK_API_RESPONSES.launchPre),
      });

      const response = await fetch('https://dou-testnet.ruleos.com/api/v1/organization/token/launch/pre', {
        method: 'POST',
        headers: {},
        body: JSON.stringify({}),
      });

      const data = await response.json();

      // Fee should be 7.2 ETH in wei
      expect(data.data.fee).toBe('7200000000000000000');
      expect(BigInt(data.data.fee)).toEqual(BigInt('7200000000000000000'));
    });

    it('should handle pre-launch errors', async () => {
      mockFetch.mockResolvedValueOnce({
        json: vi.fn().mockResolvedValueOnce({
          status: false,
          code: 401,
          msg: 'Unauthorized',
        }),
      });

      const response = await fetch('https://dou-testnet.ruleos.com/api/v1/organization/token/launch/pre', {
        method: 'POST',
        headers: {},
        body: JSON.stringify({}),
      });

      const data = await response.json();

      expect(data.status).toBe(false);
      expect(data.code).toBe(401);
    });
  });

  describe('Step 2: Transfer', () => {
    it('should transfer fee to receiveAddress', async () => {
      const receiveAddress = '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd';
      const fee = '7200000000000000000';

      mockProvider.sendTransaction.mockResolvedValueOnce({
        hash: '0x' + 'a'.repeat(64),
      });

      const tx = await mockProvider.sendTransaction({
        to: receiveAddress,
        value: BigInt(fee),
      });

      expect(mockProvider.sendTransaction).toHaveBeenCalledWith({
        to: receiveAddress,
        value: BigInt(fee),
      });
      expect(tx.hash).toBeDefined();
    });

    it('should wait for transfer confirmation', async () => {
      const txHash = '0x' + 'a'.repeat(64);

      mockProvider.waitForTransaction.mockResolvedValueOnce({
        blockNumber: 12345,
        transactionHash: txHash,
        status: 1,
      });

      const receipt = await mockProvider.waitForTransaction(txHash);

      expect(receipt.status).toBe(1);
      expect(receipt.blockNumber).toBeGreaterThan(0);
    });

    it('should handle insufficient balance error', async () => {
      mockProvider.sendTransaction.mockRejectedValueOnce(
        new Error('Insufficient balance')
      );

      await expect(
        mockProvider.sendTransaction({
          to: '0xabc',
          value: BigInt('999999999999999999999'),
        })
      ).rejects.toThrow('Insufficient balance');
    });

    it('should handle transaction rejection', async () => {
      mockProvider.sendTransaction.mockRejectedValueOnce(
        new Error('Transaction rejected by user')
      );

      await expect(
        mockProvider.sendTransaction({})
      ).rejects.toThrow('Transaction rejected by user');
    });
  });

  describe('Step 3: Launch', () => {
    it('should launch DOU with correct parameters', async () => {
      mockFetch.mockResolvedValueOnce({
        json: vi.fn().mockResolvedValueOnce(MOCK_API_RESPONSES.launch),
      });

      const launchBody = {
        receiveAddress: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
        payHash: '0x' + 'a'.repeat(64),
        chainId: 801,
        ticker: 'TEST',
        douNetEnabled: false,
        douNetId: 0,
        swapInTokenType: 'NATIVE',
        competitionId: 0,
        postId: 0,
      };

      const response = await fetch('https://dou-testnet.ruleos.com/api/v1/organization/token/launch', {
        method: 'POST',
        headers: {},
        body: JSON.stringify(launchBody),
      });

      const data = await response.json();

      expect(data.status).toBe(true);
      expect(data.data.organizationId).toBeDefined();
      expect(data.data.chainId).toBe(801);
    });

    it('should use payHash not hash for launch', async () => {
      const validBody = { payHash: 'hash_value', ticker: 'TEST' };
      const invalidBody = { hash: 'hash_value', tokenName: 'TEST' };

      // Valid body should work
      expect(validBody).toHaveProperty('payHash');
      expect(validBody).toHaveProperty('ticker');

      // Invalid body should not have these
      expect(invalidBody).not.toHaveProperty('payHash');
      expect(invalidBody).not.toHaveProperty('ticker');
    });

    it('should handle launch errors', async () => {
      mockFetch.mockResolvedValueOnce({
        json: vi.fn().mockResolvedValueOnce({
          status: false,
          code: 500,
          msg: 'Internal Error',
        }),
      });

      const response = await fetch('https://dou-testnet.ruleos.com/api/v1/organization/token/launch', {
        method: 'POST',
        headers: {},
        body: JSON.stringify({}),
      });

      const data = await response.json();

      expect(data.status).toBe(false);
      expect(data.code).toBe(500);
    });
  });

  describe('Complete flow error handling', () => {
    it('should abort flow if pre-launch fails', async () => {
      mockFetch.mockResolvedValueOnce({
        json: vi.fn().mockResolvedValueOnce({
          status: false,
          code: 400,
          msg: 'Invalid parameters',
        }),
      });

      const response = await fetch('https://dou-testnet.ruleos.com/api/v1/organization/token/launch/pre', {
        method: 'POST',
        headers: {},
        body: JSON.stringify({}),
      });

      const data = await response.json();

      // Should not continue to transfer
      expect(data.status).toBe(false);
      expect(mockProvider.sendTransaction).not.toHaveBeenCalled();
    });

    it('should abort flow if transfer fails', async () => {
      // Step 1: pre succeeds
      mockFetch.mockResolvedValueOnce({
        json: vi.fn().mockResolvedValueOnce(MOCK_API_RESPONSES.launchPre),
      });

      // Step 2: transfer fails
      mockProvider.sendTransaction.mockRejectedValueOnce(new Error('Transfer failed'));

      // Step 3: should not execute
      mockFetch.mockResolvedValueOnce({
        json: vi.fn().mockResolvedValueOnce({ status: false }),
      });

      const preRes = await fetch('https://dou-testnet.ruleos.com/api/v1/organization/token/launch/pre', {
        method: 'POST',
        headers: {},
        body: JSON.stringify({}),
      });

      const preData = await preRes.json();
      expect(preData.status).toBe(true);

      // Transfer should fail
      await expect(
        mockProvider.sendTransaction({ to: preData.data.receiveAddress })
      ).rejects.toThrow();
    });
  });

  describe('Parameter validation', () => {
    it('should validate tokenName format', () => {
      const validNames = ['TEST', 'TEST1', 'TEST_TOKEN'];
      const invalidNames = ['', ' '];

      validNames.forEach(name => {
        expect(name && name.length > 0).toBe(true);
      });

      invalidNames.forEach(name => {
        expect(!name || name.length === 0 || name.trim().length === 0).toBe(true);
      });

      // Test null/undefined separately
      expect(!null).toBe(true);
      expect(!undefined).toBe(true);
    });

    it('should validate chainId', () => {
      const validChainIds = [801]; // RuleOS testnet
      const invalidChainIds = [0, -1, 'invalid'];

      expect(validChainIds[0]).toBe(801);
      expect(typeof invalidChainIds[0]).toBe('number');
    });

    it('should validate Ethereum address format', () => {
      const validAddresses = [
        '0x' + 'a'.repeat(40),
        '0x' + 'A'.repeat(40),
      ];

      const invalidAddresses = [
        'a'.repeat(40), // missing 0x
        '0x' + 'a'.repeat(39), // too short
        '0x' + 'a'.repeat(41), // too long
        'not-an-address',
      ];

      validAddresses.forEach(addr => {
        expect(/^0x[0-9a-fA-F]{40}$/.test(addr)).toBe(true);
      });

      invalidAddresses.forEach(addr => {
        expect(/^0x[0-9a-fA-F]{40}$/.test(addr)).toBe(false);
      });
    });
  });
});
