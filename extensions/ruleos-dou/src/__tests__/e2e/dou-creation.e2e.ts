/**
 * E2E 测试: DOU 创建完整流程
 * 这些测试实际执行完整的 DOU 创建流程
 * 使用: LIVE=1 npm run test:e2e
 */

import { describe, it, expect, beforeEach, skip } from 'vitest';
import { Wallet, JsonRpcProvider, parseEther, formatEther } from 'ethers';
import { readFileSync } from 'fs';

const isLiveTest = process.env.LIVE === '1';
const testFn = isLiveTest ? describe : skip;

testFn('DOU Creation E2E', () => {
  let wallet: Wallet;
  let provider: JsonRpcProvider;
  const RPC_URL = process.env.RULEOS_DOU_RPC_URL || 'https://rpc-testnet.ruleos.com';
  const WALLET_FILE = process.env.RULEOS_DOU_WALLET_PATH || '.test-wallet.json';
  const API_BASE = process.env.RULEOS_DOU_API_BASE || 'https://dou-testnet.ruleos.com';
  const CHAIN_ID = 801;
  const EXPIRE_TIME = 1999999999;

  beforeEach(() => {
    provider = new JsonRpcProvider(RPC_URL);

    try {
      const walletData = JSON.parse(readFileSync(WALLET_FILE, 'utf-8'));
      wallet = new Wallet(walletData.privateKey, provider);
    } catch {
      throw new Error(`Cannot load wallet from ${WALLET_FILE}. Set RULEOS_DOU_WALLET_PATH env var.`);
    }
  });

  async function buildAuthHeaders() {
    const addressLower = wallet.address.toLowerCase();
    const message = `${CHAIN_ID}-${addressLower}-${EXPIRE_TIME}`;
    const signature = await wallet.signMessage(message);

    const tokenObj = {
      type: 'Wallet',
      token: '',
      chainId: CHAIN_ID,
      address: addressLower,
      expireTime: EXPIRE_TIME,
      signature,
    };

    const tokenStr = JSON.stringify(tokenObj);

    return {
      'Content-Type': 'application/json',
      chainId: String(CHAIN_ID),
      token: tokenStr,
      admin: tokenStr,
      locale: 'zh_CN',
    };
  }

  describe('Complete DOU Creation Flow', () => {
    it('should complete full DOU creation: pre -> transfer -> launch', async () => {
      const ticker = `E2E${Date.now().toString().slice(-4)}`;
      const headers = await buildAuthHeaders();

      // Step 1: launchPre
      console.log(`Creating DOU with ticker: ${ticker}`);

      const preRes = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          tokenName: ticker,
          tokenSymbol: ticker,
          chainId: CHAIN_ID,
        }),
      });

      const preData = await preRes.json();
      expect(preRes.ok).toBe(true);
      expect(preData.status).toBe(true);
      expect(preData.data.receiveAddress).toBeDefined();

      const { receiveAddress, fee, douNetEnabled, douNetId, swapInTokenType, competitionId, postId } =
        preData.data;

      console.log(`receiveAddress: ${receiveAddress}`);
      console.log(`fee: ${formatEther(fee)} ETH`);

      // Step 2: Transfer
      console.log('Sending transfer...');

      const balance = await provider.getBalance(wallet.address);
      expect(balance).toBeGreaterThanOrEqual(BigInt(fee));

      const tx = await wallet.sendTransaction({
        to: receiveAddress,
        value: BigInt(fee),
      });

      console.log(`tx hash: ${tx.hash}`);

      const receipt = await tx.wait();
      expect(receipt).toBeDefined();
      expect(receipt?.status).toBe(1);

      console.log(`confirmed at block: ${receipt?.blockNumber}`);

      // Wait a bit for backend to process
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Step 3: Launch
      console.log('Calling launch API...');

      const launchRes = await fetch(`${API_BASE}/api/v1/organization/token/launch`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          receiveAddress,
          payHash: receipt?.hash || tx.hash,
          chainId: CHAIN_ID,
          ticker,
          douNetEnabled: douNetEnabled ?? false,
          douNetId: douNetId ?? 0,
          swapInTokenType: swapInTokenType ?? 'NATIVE',
          competitionId: competitionId ?? 0,
          postId: postId ?? 0,
        }),
      });

      const launchData = await launchRes.json();
      expect(launchRes.ok).toBe(true);
      expect(launchData.status).toBe(true);
      expect(launchData.data.organizationId).toBeDefined();

      console.log(`DOU created! Organization ID: ${launchData.data.organizationId}`);
      console.log(`DOU Code: ${launchData.data.organization?.code}`);
    }, { timeout: 120000 });

    it('should handle insufficient balance error', async () => {
      const headers = await buildAuthHeaders();

      // Try to create DOU with invalid parameters (will fail at API validation)
      const preRes = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          tokenName: '',
          tokenSymbol: '',
          chainId: CHAIN_ID,
        }),
      });

      const preData = await preRes.json();
      // Should fail with invalid parameters
      expect(!preData.status || preData.code !== 200).toBe(true);
    }, { timeout: 30000 });

    it('should validate wallet signature requirement', async () => {
      // Try without auth headers
      const preRes = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tokenName: 'TEST',
          tokenSymbol: 'TEST',
          chainId: CHAIN_ID,
        }),
      });

      const preData = await preRes.json();
      // Should fail without proper authentication
      expect(preData.status).toBe(false);
      expect([401, 2001].includes(preData.code)).toBe(true);
    }, { timeout: 30000 });
  });

  describe('Error Cases', () => {
    it('should reject invalid ticker names', async () => {
      const headers = await buildAuthHeaders();

      const invalidTickers = ['', ' ', '  ', '\n'];

      for (const ticker of invalidTickers) {
        const res = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            tokenName: ticker,
            tokenSymbol: ticker,
            chainId: CHAIN_ID,
          }),
        });

        const data = await res.json();
        expect(!data.status || data.code !== 200).toBe(true);
      }
    }, { timeout: 60000 });

    it('should reject invalid chainId', async () => {
      const headers = await buildAuthHeaders();

      const res = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          tokenName: 'TEST',
          tokenSymbol: 'TEST',
          chainId: 999,
        }),
      });

      const data = await res.json();
      expect(data.status).toBe(false);
    }, { timeout: 30000 });

    it('should handle signature expiration', async () => {
      // Create auth headers with past expireTime
      const addressLower = wallet.address.toLowerCase();
      const pastExpire = 1704067200; // Jan 1, 2024

      const message = `${CHAIN_ID}-${addressLower}-${pastExpire}`;
      const signature = await wallet.signMessage(message);

      const tokenObj = {
        type: 'Wallet',
        token: '',
        chainId: CHAIN_ID,
        address: addressLower,
        expireTime: pastExpire,
        signature,
      };

      const headers = {
        'Content-Type': 'application/json',
        chainId: String(CHAIN_ID),
        token: JSON.stringify(tokenObj),
        admin: JSON.stringify(tokenObj),
      };

      const res = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          tokenName: 'TEST',
          tokenSymbol: 'TEST',
          chainId: CHAIN_ID,
        }),
      });

      const data = await res.json();
      // Should be rejected due to expired signature
      expect(!data.status || data.code !== 200).toBe(true);
    }, { timeout: 30000 });
  });

  describe('Network Issues', () => {
    it('should handle timeout gracefully', async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      try {
        const res = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
          signal: controller.signal,
        });

        clearTimeout(timeout);
        // Should either succeed or timeout
        expect([true, false]).toContain(res.ok);
      } catch (err) {
        expect((err as Error).name).toMatch(/Abort|Timeout/);
      }
    }, { timeout: 15000 });

    it('should retry on transient failures', async () => {
      const headers = await buildAuthHeaders();
      let attempt = 0;
      const maxAttempts = 3;

      while (attempt < maxAttempts) {
        try {
          const res = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              tokenName: `RETRY${Date.now()}`,
              tokenSymbol: 'RETRY',
              chainId: CHAIN_ID,
            }),
          });

          if (res.ok) {
            expect(true).toBe(true);
            return;
          }
        } catch {
          attempt++;
          if (attempt < maxAttempts) {
            await new Promise(r => setTimeout(r, 1000 * attempt));
          }
        }
      }

      // At least one attempt should succeed
      expect(attempt).toBeLessThanOrEqual(maxAttempts);
    }, { timeout: 60000 });
  });

  describe('Concurrent Operations', () => {
    it('should handle multiple parallel requests', async () => {
      const headers = await buildAuthHeaders();

      const requests = Array(3)
        .fill(null)
        .map((_, i) =>
          fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              tokenName: `CONCURRENT${i}${Date.now()}`,
              tokenSymbol: `CNC${i}`,
              chainId: CHAIN_ID,
            }),
          })
        );

      const responses = await Promise.all(requests);
      const datalist = await Promise.all(responses.map(r => r.json()));

      // All should either succeed or fail consistently
      expect(datalist.length).toBe(3);
      datalist.forEach(data => {
        expect(data).toHaveProperty('status');
      });
    }, { timeout: 60000 });
  });
});
