/**
 * E2E 测试: Token 操作完整流程
 * 这些测试需要实际的 testnet 环境和真实资金
 * 使用: LIVE=1 npm run test:e2e
 */

import { describe, it, expect, beforeEach, skip } from 'vitest';
import { Wallet, JsonRpcProvider, parseEther, formatEther } from 'ethers';
import { readFileSync } from 'fs';

const isLiveTest = process.env.LIVE === '1';
const testFn = isLiveTest ? describe : skip;

testFn('Token Operations E2E', () => {
  let wallet: Wallet;
  let provider: JsonRpcProvider;
  const RPC_URL = process.env.RULEOS_DOU_RPC_URL || 'https://rpc-testnet.ruleos.com';
  const WALLET_FILE = process.env.RULEOS_DOU_WALLET_PATH || '.test-wallet.json';

  beforeEach(() => {
    provider = new JsonRpcProvider(RPC_URL);

    try {
      const walletData = JSON.parse(readFileSync(WALLET_FILE, 'utf-8'));
      wallet = new Wallet(walletData.privateKey);
    } catch {
      throw new Error(`Cannot load wallet from ${WALLET_FILE}. Set RULEOS_DOU_WALLET_PATH env var.`);
    }
  });

  describe('Token Query', () => {
    it('should query token list from API', async () => {
      const response = await fetch('https://dou-testnet.ruleos.com/launch-api/v2/tokeninfo/tokens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chainId: 801,
          page: 1,
          pageSize: 10,
        }),
      });

      const data = await response.json();

      expect(response.ok).toBe(true);
      expect(data.status).toBe(true);
      expect(Array.isArray(data.data.list)).toBe(true);
    }, { timeout: 30000 });

    it('should get token detail', async () => {
      // First get list to find a token
      const listRes = await fetch('https://dou-testnet.ruleos.com/launch-api/v2/tokeninfo/tokens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chainId: 801, page: 1, pageSize: 1 }),
      });

      const listData = await listRes.json();
      expect(listData.data.list.length).toBeGreaterThan(0);

      const token = listData.data.list[0];

      // Then get detail
      const detailRes = await fetch('https://dou-testnet.ruleos.com/launch-api/v1/tokeninfo/tokendetail', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'chainId': '801',
          'tokenId': token.tokenId?.toString() || '1',
        },
      });

      const detailData = await detailRes.json();

      expect(detailData.status).toBe(true);
      expect(detailData.data).toHaveProperty('tokenName');
      expect(detailData.data).toHaveProperty('decimals');
    }, { timeout: 30000 });
  });

  describe('Wallet Balance', () => {
    it('should get current ETH balance', async () => {
      const balance = await provider.getBalance(wallet.address);

      expect(balance).toBeGreaterThanOrEqual(0n);
      console.log(`Wallet ${wallet.address} balance: ${formatEther(balance)} ETH`);
    });

    it('should check balance is sufficient for transaction', async () => {
      const balance = await provider.getBalance(wallet.address);
      const requiredBalance = parseEther('0.01'); // 0.01 ETH

      expect(balance).toBeGreaterThanOrEqual(requiredBalance);
    });
  });

  describe('Token Balance on Smart Contract', () => {
    it('should query ERC20 token balance', async () => {
      // Example token address (you may need to update this)
      const tokenAddress = '0x31ad94b77686016694eec62a46d4d322d00cbf07';
      const tokenABI = [
        'function balanceOf(address owner) view returns (uint256)',
        'function name() view returns (string)',
        'function symbol() view returns (string)',
        'function decimals() view returns (uint8)',
      ];

      const contract = new ethers.Contract(tokenAddress, tokenABI, provider);

      const balance = await contract.balanceOf(wallet.address);
      const name = await contract.name();
      const symbol = await contract.symbol();
      const decimals = await contract.decimals();

      console.log(`Token: ${name} (${symbol})`);
      console.log(`Balance: ${balance.toString()} (decimals: ${decimals})`);

      expect(balance).toBeGreaterThanOrEqual(0n);
    }, { timeout: 30000 });
  });

  describe('Block Information', () => {
    it('should get current block number', async () => {
      const blockNumber = await provider.getBlockNumber();

      expect(blockNumber).toBeGreaterThan(0);
      console.log(`Current block: ${blockNumber}`);
    });

    it('should get gas price', async () => {
      const gasPrice = await provider.getGasPrice();

      expect(gasPrice).toBeGreaterThan(0n);
      console.log(`Gas price: ${formatEther(gasPrice)} ETH`);
    });

    it('should get network info', async () => {
      const network = await provider.getNetwork();

      expect(network.chainId).toBe(801);
      console.log(`Network: ${network.name} (Chain ID: ${network.chainId})`);
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid token ID', async () => {
      const res = await fetch('https://dou-testnet.ruleos.com/launch-api/v1/tokeninfo/tokendetail', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'chainId': '801',
          'tokenId': '999999999',
        },
      });

      const data = await res.json();

      // Should either return 404 or error status
      expect(!data.status || res.status === 404).toBe(true);
    }, { timeout: 30000 });

    it('should handle network errors gracefully', async () => {
      const res = await fetch('https://invalid-rpc.ruleos.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      }).catch(err => ({ error: err.message }));

      expect('error' in res).toBe(true);
    });
  });

  describe('Rate limiting', () => {
    it('should handle rate limit responses', async () => {
      // Make multiple rapid requests
      const requests = Array(5).fill(null).map(() =>
        fetch('https://dou-testnet.ruleos.com/launch-api/v2/tokeninfo/tokens', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chainId: 801, page: 1, pageSize: 1 }),
        })
      );

      const responses = await Promise.all(requests);

      // At least one should succeed
      expect(responses.some(r => r.ok)).toBe(true);
    }, { timeout: 60000 });
  });
});
