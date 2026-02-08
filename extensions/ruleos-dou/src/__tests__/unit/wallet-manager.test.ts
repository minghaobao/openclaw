import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdirSync, rmSync, existsSync } from 'fs';
import { join } from 'path';
import { createWalletManager } from '../../wallet/manager';
import { WalletError } from '../../errors';

describe('WalletManager', () => {
  let tempDir: string;
  const testPassword = 'TestPassword123';

  beforeEach(() => {
    // 创建临时目录用于测试
    tempDir = join('/tmp', `wallet-test-${Date.now()}`);
    mkdirSync(tempDir, { recursive: true });
  });

  afterEach(() => {
    // 清理临时目录
    if (existsSync(tempDir)) {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });

  describe('创建钱包', () => {
    it('should create a new wallet', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      const wallet = await manager.createWallet(testPassword);

      expect(wallet).toBeDefined();
      expect(wallet.address).toBeDefined();
      expect(wallet.address).toMatch(/^0x[0-9a-fA-F]{40}$/);
      expect(wallet.name).toContain('Wallet-');
      expect(wallet.isDefault).toBe(true);
      expect(wallet.createdAt).toBeDefined();
    });

    it('should create wallet with custom name', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      const wallet = await manager.createWallet(testPassword, { name: 'My Wallet' });

      expect(wallet.name).toBe('My Wallet');
    });

    it('should reject weak password', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      await expect(manager.createWallet('weak')).rejects.toThrow();
    });

    it('should make first wallet default', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      const wallet1 = await manager.createWallet(testPassword);
      const wallet2 = await manager.createWallet(testPassword);

      expect(wallet1.isDefault).toBe(true);
      expect(wallet2.isDefault).toBe(false);
    });
  });

  describe('导入钱包', () => {
    it('should import wallet from private key', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      // 先创建一个钱包获取私钥
      const { Wallet } = await import('ethers');
      const testWallet = Wallet.createRandom();

      const imported = await manager.importWallet(testWallet.privateKey, testPassword);

      expect(imported.address).toBe(testWallet.address);
      expect(imported.name).toContain('Wallet-');
    });

    it('should reject invalid private key', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      await expect(manager.importWallet('invalid-key', testPassword)).rejects.toThrow();
    });

    it('should prevent duplicate wallet import', async () => {
      const manager = createWalletManager({ stateDir: tempDir });
      const { Wallet } = await import('ethers');
      const testWallet = Wallet.createRandom();

      await manager.importWallet(testWallet.privateKey, testPassword);

      // 尝试再次导入相同的钱包
      await expect(manager.importWallet(testWallet.privateKey, testPassword)).rejects.toThrow();
    });
  });

  describe('加载钱包', () => {
    it('should load wallet with correct password', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      const created = await manager.createWallet(testPassword);
      const loaded = await manager.loadWallet(created.address, testPassword);

      expect(loaded.address).toBe(created.address);
    });

    it('should reject wrong password', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      const created = await manager.createWallet(testPassword);

      await expect(manager.loadWallet(created.address, 'WrongPassword123')).rejects.toThrow();
    });

    it('should reject non-existent wallet', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      await expect(
        manager.loadWallet('0x' + '0'.repeat(40), testPassword),
      ).rejects.toThrow();
    });
  });

  describe('钱包列表', () => {
    it('should list all wallets', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      await manager.createWallet(testPassword);
      await manager.createWallet(testPassword);
      await manager.createWallet(testPassword);

      const wallets = manager.listWallets();

      expect(wallets).toHaveLength(3);
      expect(wallets[0].isDefault).toBe(true);
      expect(wallets[1].isDefault).toBe(false);
      expect(wallets[2].isDefault).toBe(false);
    });

    it('should return empty list for new manager', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      const wallets = manager.listWallets();

      expect(wallets).toHaveLength(0);
    });
  });

  describe('默认钱包管理', () => {
    it('should get default wallet', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      const wallet1 = await manager.createWallet(testPassword);
      const wallet2 = await manager.createWallet(testPassword);

      const defaultWallet = manager.getDefaultWallet();

      expect(defaultWallet?.address).toBe(wallet1.address);
    });

    it('should set default wallet', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      const wallet1 = await manager.createWallet(testPassword);
      const wallet2 = await manager.createWallet(testPassword);

      manager.setDefaultWallet(wallet2.address);

      const defaultWallet = manager.getDefaultWallet();

      expect(defaultWallet?.address).toBe(wallet2.address);
    });

    it('should load default wallet', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      const created = await manager.createWallet(testPassword);
      const loaded = await manager.loadDefaultWallet(testPassword);

      expect(loaded.address).toBe(created.address);
    });

    it('should reject setting non-existent wallet as default', () => {
      const manager = createWalletManager({ stateDir: tempDir });

      expect(() => {
        manager.setDefaultWallet('0x' + '0'.repeat(40));
      }).toThrow();
    });
  });

  describe('钱包操作', () => {
    it('should check if wallet exists', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      const wallet = await manager.createWallet(testPassword);

      expect(manager.hasWallet(wallet.address)).toBe(true);
      expect(manager.hasWallet('0x' + '0'.repeat(40))).toBe(false);
    });

    it('should get wallet info', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      const created = await manager.createWallet(testPassword, { name: 'Test Wallet' });
      const info = manager.getWalletInfo(created.address);

      expect(info?.name).toBe('Test Wallet');
      expect(info?.address).toBe(created.address);
    });

    it('should rename wallet', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      const wallet = await manager.createWallet(testPassword);
      manager.renameWallet(wallet.address, 'New Name');

      const updated = manager.getWalletInfo(wallet.address);

      expect(updated?.name).toBe('New Name');
    });

    it('should delete wallet', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      const wallet = await manager.createWallet(testPassword);
      manager.deleteWallet(wallet.address);

      const wallets = manager.listWallets();

      expect(wallets).toHaveLength(0);
    });

    it('should handle default wallet deletion', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      const wallet1 = await manager.createWallet(testPassword);
      const wallet2 = await manager.createWallet(testPassword);

      manager.deleteWallet(wallet1.address);

      const defaultWallet = manager.getDefaultWallet();

      expect(defaultWallet?.address).toBe(wallet2.address);
    });

    it('should verify password correctly', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      const wallet = await manager.createWallet(testPassword);

      expect(await manager.verifyPassword(wallet.address, testPassword)).toBe(true);
      expect(await manager.verifyPassword(wallet.address, 'WrongPassword123')).toBe(false);
    });

    it('should get stats', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      await manager.createWallet(testPassword);
      await manager.createWallet(testPassword);

      const stats = manager.getStats();

      expect(stats.totalWallets).toBe(2);
      expect(stats.defaultWallet).toBeDefined();
      expect(stats.wallets).toHaveLength(2);
    });
  });

  describe('错误处理', () => {
    it('should handle empty password', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      await expect(manager.createWallet('')).rejects.toThrow();
    });

    it('should handle rename non-existent wallet', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      expect(() => {
        manager.renameWallet('0x' + '0'.repeat(40), 'New Name');
      }).toThrow();
    });

    it('should handle delete non-existent wallet', async () => {
      const manager = createWalletManager({ stateDir: tempDir });

      expect(() => {
        manager.deleteWallet('0x' + '0'.repeat(40));
      }).toThrow();
    });
  });
});
