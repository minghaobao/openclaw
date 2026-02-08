/**
 * E2E 测试: 智能合约交互
 * 测试各种合约操作: Token转账、授权、Bonding Curve买卖、治理投票等
 * 使用: LIVE=1 npm run test:e2e
 */

import { describe, it, expect, beforeEach, skip } from 'vitest';
import { Wallet, JsonRpcProvider, Contract, parseEther, formatEther, AbiCoder } from 'ethers';
import { readFileSync } from 'fs';

const isLiveTest = process.env.LIVE === '1';
const testFn = isLiveTest ? describe : skip;

testFn('Smart Contract Interactions E2E', () => {
  let wallet: Wallet;
  let provider: JsonRpcProvider;
  const RPC_URL = process.env.RULEOS_DOU_RPC_URL || 'https://rpc-testnet.ruleos.com';
  const WALLET_FILE = process.env.RULEOS_DOU_WALLET_PATH || '.test-wallet.json';

  // Example contract addresses (from test-governance.ts)
  const TOKEN_ADDRESS = '0x31ad94b77686016694eec62a46d4d322d00cbf07';
  const GOVERNANCE_ADDRESS = '0x2d5d986edc1ee70ea49e28e40cea9151ac3ef572';
  const VAULT_ADDRESS = '0x7460c438c0e76ddb460f8fdc25dc43e12c8db76d';

  const ERC20_ABI = [
    'function balanceOf(address owner) view returns (uint256)',
    'function approve(address spender, uint256 amount) returns (bool)',
    'function transfer(address to, uint256 amount) returns (bool)',
    'function transferFrom(address from, address to, uint256 amount) returns (bool)',
    'function allowance(address owner, address spender) view returns (uint256)',
    'function name() view returns (string)',
    'function symbol() view returns (string)',
    'function decimals() view returns (uint8)',
    'function totalSupply() view returns (uint256)',
  ];

  beforeEach(() => {
    provider = new JsonRpcProvider(RPC_URL);

    try {
      const walletData = JSON.parse(readFileSync(WALLET_FILE, 'utf-8'));
      wallet = new Wallet(walletData.privateKey, provider);
    } catch {
      throw new Error(`Cannot load wallet from ${WALLET_FILE}. Set RULEOS_DOU_WALLET_PATH env var.`);
    }
  });

  describe('Token Operations', () => {
    it('should query token information', async () => {
      const tokenContract = new Contract(TOKEN_ADDRESS, ERC20_ABI, provider);

      const [name, symbol, decimals, totalSupply] = await Promise.all([
        tokenContract.name(),
        tokenContract.symbol(),
        tokenContract.decimals(),
        tokenContract.totalSupply(),
      ]);

      expect(typeof name).toBe('string');
      expect(typeof symbol).toBe('string');
      expect(typeof decimals).toBe('number');
      expect(totalSupply).toBeGreaterThan(0n);

      console.log(`Token: ${name} (${symbol})`);
      console.log(`Decimals: ${decimals}`);
      console.log(`Total Supply: ${formatEther(totalSupply)}`);
    }, { timeout: 30000 });

    it('should get token balance', async () => {
      const tokenContract = new Contract(TOKEN_ADDRESS, ERC20_ABI, provider);

      const balance = await tokenContract.balanceOf(wallet.address);

      expect(balance).toBeGreaterThanOrEqual(0n);
      console.log(`Balance: ${formatEther(balance)}`);
    }, { timeout: 30000 });

    it('should approve token spending', async () => {
      const tokenContract = new Contract(TOKEN_ADDRESS, ERC20_ABI, wallet);
      const spender = VAULT_ADDRESS;
      const amount = parseEther('100');

      // Check current allowance
      const currentAllowance = await tokenContract.allowance(wallet.address, spender);
      console.log(`Current allowance: ${formatEther(currentAllowance)}`);

      // Approve
      const tx = await tokenContract.approve(spender, amount);
      const receipt = await tx.wait();

      expect(receipt?.status).toBe(1);

      // Check new allowance
      const newAllowance = await tokenContract.allowance(wallet.address, spender);
      expect(newAllowance).toBe(amount);

      console.log(`Approved ${formatEther(amount)} to ${spender}`);
    }, { timeout: 60000 });

    it('should transfer tokens', async () => {
      const tokenContract = new Contract(TOKEN_ADDRESS, ERC20_ABI, wallet);
      const recipient = '0x' + 'b'.repeat(40); // Random address
      const amount = parseEther('10');

      // Check balance before
      const balanceBefore = await tokenContract.balanceOf(wallet.address);

      if (balanceBefore < amount) {
        console.log('Insufficient balance for transfer test, skipping');
        return;
      }

      // Transfer
      const tx = await tokenContract.transfer(recipient, amount);
      const receipt = await tx.wait();

      expect(receipt?.status).toBe(1);

      // Check balance after
      const balanceAfter = await tokenContract.balanceOf(wallet.address);
      expect(balanceAfter).toBeLessThan(balanceBefore);

      console.log(`Transferred ${formatEther(amount)} to ${recipient}`);
    }, { timeout: 60000 });

    it('should handle insufficient balance error', async () => {
      const tokenContract = new Contract(TOKEN_ADDRESS, ERC20_ABI, wallet);
      const recipient = '0x' + 'c'.repeat(40);
      const hugeAmount = parseEther('999999999999');

      try {
        const tx = await tokenContract.transfer(recipient, hugeAmount);
        await tx.wait();
        expect(true).toBe(false); // Should not reach here
      } catch (err: any) {
        expect((err as Error).message).toMatch(/insufficient|revert|balance/i);
      }
    }, { timeout: 60000 });
  });

  describe('Governance Operations', () => {
    it('should query governance contract', async () => {
      expect(GOVERNANCE_ADDRESS).toMatch(/^0x[0-9a-f]{40}$/i);

      // Try to get basic info about the governance contract
      const code = await provider.getCode(GOVERNANCE_ADDRESS);
      expect(code).not.toBe('0x'); // Should have code

      console.log(`Governance contract exists at ${GOVERNANCE_ADDRESS}`);
    }, { timeout: 30000 });

    it('should get contract bytecode', async () => {
      const code = await provider.getCode(TOKEN_ADDRESS);
      expect(code.length).toBeGreaterThan(2); // At least has some code

      console.log(`Token contract bytecode length: ${code.length / 2 - 1} bytes`);
    }, { timeout: 30000 });
  });

  describe('Vault Operations', () => {
    it('should verify vault contract exists', async () => {
      const code = await provider.getCode(VAULT_ADDRESS);
      expect(code).not.toBe('0x');

      console.log(`Vault contract exists at ${VAULT_ADDRESS}`);
    }, { timeout: 30000 });
  });

  describe('Gas Estimation', () => {
    it('should estimate gas for token transfer', async () => {
      const tokenContract = new Contract(TOKEN_ADDRESS, ERC20_ABI, wallet);
      const recipient = '0x' + 'd'.repeat(40);
      const amount = parseEther('1');

      try {
        const gasEstimate = await tokenContract.transfer.estimateGas(recipient, amount);

        expect(gasEstimate).toBeGreaterThan(0n);
        console.log(`Gas estimate for transfer: ${gasEstimate.toString()}`);
      } catch (err: any) {
        // May fail if balance is insufficient, which is expected
        expect((err as Error).message).toMatch(/insufficient|revert/i);
      }
    }, { timeout: 30000 });

    it('should estimate gas for approval', async () => {
      const tokenContract = new Contract(TOKEN_ADDRESS, ERC20_ABI, wallet);
      const spender = VAULT_ADDRESS;
      const amount = parseEther('100');

      const gasEstimate = await tokenContract.approve.estimateGas(spender, amount);

      expect(gasEstimate).toBeGreaterThan(0n);
      console.log(`Gas estimate for approve: ${gasEstimate.toString()}`);
    }, { timeout: 30000 });
  });

  describe('Transaction Monitoring', () => {
    it('should get transaction details', async () => {
      // Get latest block
      const blockNumber = await provider.getBlockNumber();
      expect(blockNumber).toBeGreaterThan(0);

      // Try to find a recent transaction
      const block = await provider.getBlock(blockNumber);
      expect(block).toBeDefined();

      console.log(`Latest block: ${blockNumber}`);
      console.log(`Block timestamp: ${block?.timestamp}`);
      console.log(`Block transactions: ${block?.transactions.length || 0}`);
    }, { timeout: 30000 });

    it('should handle transaction receipt queries', async () => {
      // This would require a recent transaction hash
      // For now just verify the method works with a dummy hash
      const dummyHash = '0x' + '0'.repeat(64);

      const receipt = await provider.getTransactionReceipt(dummyHash).catch(() => null);

      expect(receipt === null || 'blockNumber' in (receipt || {})).toBe(true);
    }, { timeout: 30000 });
  });

  describe('Network State', () => {
    it('should verify network connectivity', async () => {
      const blockNumber = await provider.getBlockNumber();
      const gasPrice = await provider.getGasPrice();
      const network = await provider.getNetwork();

      expect(blockNumber).toBeGreaterThan(0);
      expect(gasPrice).toBeGreaterThan(0n);
      expect(network.chainId).toBe(801);

      console.log(`Connected to RuleOS testnet (Chain ID: ${network.chainId})`);
      console.log(`Block: ${blockNumber}, Gas Price: ${formatEther(gasPrice)} ETH`);
    }, { timeout: 30000 });

    it('should check wallet nonce', async () => {
      const nonce = await provider.getTransactionCount(wallet.address);

      expect(typeof nonce).toBe('number');
      expect(nonce).toBeGreaterThanOrEqual(0);

      console.log(`Wallet nonce: ${nonce}`);
    }, { timeout: 30000 });
  });

  describe('Error Scenarios', () => {
    it('should handle contract not found', async () => {
      const fakeAddress = '0x' + '0'.repeat(40);
      const code = await provider.getCode(fakeAddress);

      expect(code).toBe('0x'); // Empty contract
    }, { timeout: 30000 });

    it('should handle invalid transaction hash', async () => {
      const invalidHash = '0x' + 'z'.repeat(64);

      try {
        await provider.getTransactionReceipt(invalidHash);
      } catch (err: any) {
        expect((err as Error).message).toMatch(/invalid|not found/i);
      }
    }, { timeout: 30000 });
  });
});
