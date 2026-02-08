/**
 * 高层钱包管理器
 * 提供简化的钱包管理接口
 */

import { Wallet } from 'ethers';
import {
  createKeystoreWallet,
  importKeystoreWallet,
  loadKeystoreWallet,
  listKeystoreWallets,
  getDefaultWallet,
  setDefaultWallet,
  deleteKeystoreWallet,
  renameKeystoreWallet,
  type KeystoreEntry,
} from './keystore.js';
import { WalletError, WalletNotConfiguredError } from '../errors.js';

export interface WalletManagerConfig {
  stateDir?: string;
}

export interface CreateWalletOptions {
  name?: string;
}

export interface ImportWalletOptions {
  name?: string;
}

/**
 * 钱包管理器
 */
export class WalletManager {
  constructor(private config: WalletManagerConfig = {}) {}

  /**
   * 创建新钱包
   */
  async createWallet(password: string, options?: CreateWalletOptions): Promise<KeystoreEntry> {
    if (!password || password.length < 8) {
      throw new WalletError('密码长度至少8个字符', 'WEAK_PASSWORD');
    }

    return createKeystoreWallet({
      password,
      name: options?.name,
      stateDir: this.config.stateDir,
    });
  }

  /**
   * 导入钱包
   */
  async importWallet(
    privateKey: string,
    password: string,
    options?: ImportWalletOptions,
  ): Promise<KeystoreEntry> {
    if (!password || password.length < 8) {
      throw new WalletError('密码长度至少8个字符', 'WEAK_PASSWORD');
    }

    return importKeystoreWallet({
      privateKey,
      password,
      name: options?.name,
      stateDir: this.config.stateDir,
    });
  }

  /**
   * 加载钱包
   */
  async loadWallet(address: string, password: string): Promise<Wallet> {
    return loadKeystoreWallet({
      address,
      password,
      stateDir: this.config.stateDir,
    });
  }

  /**
   * 列出所有钱包
   */
  listWallets(): KeystoreEntry[] {
    return listKeystoreWallets(this.config.stateDir);
  }

  /**
   * 获取默认钱包
   */
  getDefaultWallet(): KeystoreEntry | undefined {
    return getDefaultWallet(this.config.stateDir);
  }

  /**
   * 设置默认钱包
   */
  setDefaultWallet(address: string): void {
    setDefaultWallet(address, this.config.stateDir);
  }

  /**
   * 删除钱包
   */
  deleteWallet(address: string): void {
    deleteKeystoreWallet(address, this.config.stateDir);
  }

  /**
   * 重命名钱包
   */
  renameWallet(address: string, newName: string): void {
    renameKeystoreWallet(address, newName, this.config.stateDir);
  }

  /**
   * 检查钱包是否存在
   */
  hasWallet(address: string): boolean {
    const wallets = this.listWallets();
    return wallets.some(w => w.address.toLowerCase() === address.toLowerCase());
  }

  /**
   * 获取钱包信息
   */
  getWalletInfo(address: string): KeystoreEntry | undefined {
    const wallets = this.listWallets();
    return wallets.find(w => w.address.toLowerCase() === address.toLowerCase());
  }

  /**
   * 加载默认钱包
   */
  async loadDefaultWallet(password: string): Promise<Wallet> {
    const defaultWallet = this.getDefaultWallet();
    if (!defaultWallet) {
      throw new WalletNotConfiguredError();
    }

    return this.loadWallet(defaultWallet.address, password);
  }

  /**
   * 验证钱包密码
   */
  async verifyPassword(address: string, password: string): Promise<boolean> {
    try {
      await this.loadWallet(address, password);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * 获取钱包统计信息
   */
  getStats() {
    const wallets = this.listWallets();
    return {
      totalWallets: wallets.length,
      defaultWallet: this.getDefaultWallet()?.address,
      wallets: wallets.map(w => ({
        address: w.address,
        name: w.name,
        isDefault: w.isDefault,
        createdAt: w.createdAt,
      })),
    };
  }
}

/**
 * 创建钱包管理器
 */
export function createWalletManager(config?: WalletManagerConfig): WalletManager {
  return new WalletManager(config);
}
