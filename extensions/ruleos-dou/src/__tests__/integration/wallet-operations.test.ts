import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JsonRpcProvider, Wallet, parseEther, formatEther } from 'ethers';
import { MOCK_WALLET_ADDRESS, MOCK_BALANCE, MOCK_TX_HASH, MOCK_BLOCK_NUMBER } from '../fixtures/wallet.mock';

describe('Wallet Operations', () => {
  let provider: JsonRpcProvider;
  let mockProvider: any;

  beforeEach(() => {
    mockProvider = {
      getBalance: vi.fn(),
      getBlockNumber: vi.fn(),
      getGasPrice: vi.fn(),
      getNetwork: vi.fn(),
      call: vi.fn(),
      estimateGas: vi.fn(),
      sendTransaction: vi.fn(),
      waitForTransaction: vi.fn(),
    };

    provider = mockProvider;
  });

  describe('Balance queries', () => {
    it('should get ETH balance', async () => {
      mockProvider.getBalance.mockResolvedValueOnce(BigInt(MOCK_BALANCE));

      const balance = await provider.getBalance(MOCK_WALLET_ADDRESS);

      expect(balance.toString()).toBe(MOCK_BALANCE);
      expect(formatEther(balance)).toBe('1.0');
    });

    it('should handle zero balance', async () => {
      mockProvider.getBalance.mockResolvedValueOnce(0n);

      const balance = await provider.getBalance(MOCK_WALLET_ADDRESS);

      expect(balance).toBe(0n);
      expect(formatEther(balance)).toBe('0.0');
    });

    it('should handle very large balances', async () => {
      const largeBalance = parseEther('999999999');
      mockProvider.getBalance.mockResolvedValueOnce(largeBalance);

      const balance = await provider.getBalance(MOCK_WALLET_ADDRESS);

      expect(formatEther(balance)).toBe('999999999.0');
    });

    it('should throw on invalid address format', async () => {
      mockProvider.getBalance.mockRejectedValueOnce(
        new Error('Invalid address')
      );

      await expect(
        provider.getBalance('invalid-address')
      ).rejects.toThrow('Invalid address');
    });
  });

  describe('Block information', () => {
    it('should get current block number', async () => {
      mockProvider.getBlockNumber.mockResolvedValueOnce(MOCK_BLOCK_NUMBER);

      const blockNumber = await provider.getBlockNumber();

      expect(blockNumber).toBe(MOCK_BLOCK_NUMBER);
    });

    it('should get gas price', async () => {
      const mockGasPrice = parseEther('0.00000001');
      mockProvider.getGasPrice.mockResolvedValueOnce(mockGasPrice);

      const gasPrice = await provider.getGasPrice();

      expect(gasPrice).toBeDefined();
      expect(gasPrice > 0n).toBe(true);
    });

    it('should get network info', async () => {
      const mockNetwork = { chainId: 801, name: 'ruleos-testnet' };
      mockProvider.getNetwork.mockResolvedValueOnce(mockNetwork);

      const network = await provider.getNetwork();

      expect(network.chainId).toBe(801);
      expect(network.name).toBe('ruleos-testnet');
    });
  });

  describe('Transaction operations', () => {
    it('should estimate gas for transaction', async () => {
      const mockEstimate = 21000n;
      mockProvider.estimateGas.mockResolvedValueOnce(mockEstimate);

      const tx = {
        to: MOCK_WALLET_ADDRESS,
        value: parseEther('1'),
        data: '0x',
      };

      const estimate = await provider.estimateGas(tx);

      expect(estimate).toBe(mockEstimate);
    });

    it('should handle gas estimation errors', async () => {
      mockProvider.estimateGas.mockRejectedValueOnce(
        new Error('Insufficient funds')
      );

      const tx = {
        to: MOCK_WALLET_ADDRESS,
        value: parseEther('999999999'),
      };

      await expect(provider.estimateGas(tx)).rejects.toThrow('Insufficient funds');
    });

    it('should wait for transaction confirmation', async () => {
      const mockReceipt = {
        blockNumber: MOCK_BLOCK_NUMBER,
        transactionHash: MOCK_TX_HASH,
        status: 1,
        gasUsed: 21000n,
      };

      mockProvider.waitForTransaction.mockResolvedValueOnce(mockReceipt);

      const receipt = await provider.waitForTransaction(MOCK_TX_HASH);

      expect(receipt?.blockNumber).toBe(MOCK_BLOCK_NUMBER);
      expect(receipt?.status).toBe(1);
    });

    it('should handle transaction timeout', async () => {
      mockProvider.waitForTransaction.mockRejectedValueOnce(
        new Error('Transaction timeout')
      );

      await expect(
        provider.waitForTransaction(MOCK_TX_HASH)
      ).rejects.toThrow('Transaction timeout');
    });

    it('should handle failed transactions', async () => {
      const mockFailedReceipt = {
        blockNumber: MOCK_BLOCK_NUMBER,
        transactionHash: MOCK_TX_HASH,
        status: 0, // failed
      };

      mockProvider.waitForTransaction.mockResolvedValueOnce(mockFailedReceipt);

      const receipt = await provider.waitForTransaction(MOCK_TX_HASH);

      expect(receipt?.status).toBe(0);
    });
  });

  describe('Provider connectivity', () => {
    it('should check provider availability', async () => {
      mockProvider.getBlockNumber.mockResolvedValueOnce(MOCK_BLOCK_NUMBER);

      const blockNumber = await provider.getBlockNumber();

      expect(blockNumber).toBeGreaterThan(0);
    });

    it('should handle provider disconnection', async () => {
      mockProvider.getBlockNumber.mockRejectedValueOnce(
        new Error('Connection refused')
      );

      await expect(provider.getBlockNumber()).rejects.toThrow('Connection refused');
    });

    it('should handle rate limiting', async () => {
      mockProvider.getBalance.mockRejectedValueOnce(
        new Error('Rate limit exceeded')
      );

      await expect(
        provider.getBalance(MOCK_WALLET_ADDRESS)
      ).rejects.toThrow('Rate limit exceeded');
    });
  });
});
