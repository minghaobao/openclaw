/**
 * 钱包 Keystore 加密存储模块
 * 使用 ethers.js 的 Keystore V3 格式
 */

import { Wallet, encryptKeystoreJson, decryptKeystoreJson } from 'ethers';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { InvalidPrivateKeyError, WalletError } from '../errors.js';

export type KeystoreEntry = {
  address: string;
  name: string;
  isDefault: boolean;
  createdAt: string;
};

export type KeystoreConfig = {
  defaultAddress?: string;
  wallets: KeystoreEntry[];
};

const KEYSTORE_DIR_NAME = '.clawdbot/extensions/ruleos-dou/wallets';
const CONFIG_FILENAME = 'keystore-config.json';

/**
 * 获取默认 Keystore 目录
 */
function getKeystoreDir(baseDir?: string): string {
  if (baseDir) {
    return join(baseDir, KEYSTORE_DIR_NAME);
  }
  const home = process.env.HOME || process.env.USERPROFILE || '';
  return join(home, KEYSTORE_DIR_NAME);
}

/**
 * 确保 Keystore 目录存在
 */
function ensureKeystoreDir(dir: string): void {
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
}

/**
 * 读取 Keystore 配置
 */
function readKeystoreConfig(dir: string): KeystoreConfig {
  ensureKeystoreDir(dir);
  const configPath = join(dir, CONFIG_FILENAME);

  if (!existsSync(configPath)) {
    return { wallets: [] };
  }

  try {
    const content = readFileSync(configPath, 'utf-8');
    return JSON.parse(content);
  } catch {
    return { wallets: [] };
  }
}

/**
 * 写入 Keystore 配置
 */
function writeKeystoreConfig(dir: string, config: KeystoreConfig): void {
  ensureKeystoreDir(dir);
  const configPath = join(dir, CONFIG_FILENAME);
  writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8');
}

/**
 * 创建新 Keystore 钱包
 */
export async function createKeystoreWallet(params: {
  password: string;
  name?: string;
  stateDir?: string;
}): Promise<KeystoreEntry> {
  if (!params.password) {
    throw new WalletError('密码不能为空', 'EMPTY_PASSWORD');
  }

  const wallet = Wallet.createRandom();
  const keystoreDir = getKeystoreDir(params.stateDir);
  ensureKeystoreDir(keystoreDir);

  // 加密私钥 (encryptKeystoreJson返回JSON字符串)
  const keystoreJson = await encryptKeystoreJson(wallet, params.password);
  const keystorePath = join(keystoreDir, `${wallet.address}.json`);

  // 保存 Keystore 文件
  writeFileSync(keystorePath, keystoreJson, 'utf-8');

  // 更新配置
  const config = readKeystoreConfig(keystoreDir);
  const entry: KeystoreEntry = {
    address: wallet.address,
    name: params.name || `Wallet-${wallet.address.slice(0, 8)}`,
    isDefault: config.wallets.length === 0, // 第一个钱包设为默认
    createdAt: new Date().toISOString(),
  };

  config.wallets.push(entry);
  if (entry.isDefault) {
    config.defaultAddress = entry.address;
  }
  writeKeystoreConfig(keystoreDir, config);

  return entry;
}

/**
 * 导入现有钱包
 */
export async function importKeystoreWallet(params: {
  privateKey: string;
  password: string;
  name?: string;
  stateDir?: string;
}): Promise<KeystoreEntry> {
  if (!params.password) {
    throw new WalletError('密码不能为空', 'EMPTY_PASSWORD');
  }

  let wallet: Wallet;
  try {
    wallet = new Wallet(params.privateKey);
  } catch (error) {
    throw new InvalidPrivateKeyError((error as Error).message);
  }

  const keystoreDir = getKeystoreDir(params.stateDir);
  ensureKeystoreDir(keystoreDir);

  // 检查是否已存在
  const config = readKeystoreConfig(keystoreDir);
  if (config.wallets.some(w => w.address.toLowerCase() === wallet.address.toLowerCase())) {
    throw new WalletError('钱包已存在', 'WALLET_ALREADY_EXISTS', { address: wallet.address });
  }

  // 加密私钥 (encryptKeystoreJson返回JSON字符串)
  const keystoreJson = await encryptKeystoreJson(wallet, params.password);
  const keystorePath = join(keystoreDir, `${wallet.address}.json`);

  // 保存 Keystore 文件
  writeFileSync(keystorePath, keystoreJson, 'utf-8');

  // 更新配置
  const entry: KeystoreEntry = {
    address: wallet.address,
    name: params.name || `Wallet-${wallet.address.slice(0, 8)}`,
    isDefault: config.wallets.length === 0,
    createdAt: new Date().toISOString(),
  };

  config.wallets.push(entry);
  if (entry.isDefault) {
    config.defaultAddress = entry.address;
  }
  writeKeystoreConfig(keystoreDir, config);

  return entry;
}

/**
 * 从 Keystore 加载钱包
 */
export async function loadKeystoreWallet(params: {
  address: string;
  password: string;
  stateDir?: string;
}): Promise<Wallet> {
  if (!params.password) {
    throw new WalletError('密码不能为空', 'EMPTY_PASSWORD');
  }

  const keystoreDir = getKeystoreDir(params.stateDir);
  const keystorePath = join(keystoreDir, `${params.address}.json`);

  if (!existsSync(keystorePath)) {
    throw new WalletError(`钱包不存在: ${params.address}`, 'WALLET_NOT_FOUND');
  }

  try {
    const keystoreContent = readFileSync(keystorePath, 'utf-8');
    // decryptKeystoreJson 返回一个对象，包含 privateKey 属性
    const decrypted = await decryptKeystoreJson(keystoreContent, params.password);
    return new Wallet(decrypted.privateKey);
  } catch (error) {
    const errorMsg = (error as Error).message;
    if (errorMsg.includes('invalid password') || errorMsg.includes('MAC mismatch')) {
      throw new WalletError('密码错误', 'INVALID_PASSWORD');
    }
    throw new WalletError(`加载钱包失败: ${errorMsg}`, 'KEYSTORE_LOAD_ERROR');
  }
}

/**
 * 列出所有 Keystore 钱包
 */
export function listKeystoreWallets(stateDir?: string): KeystoreEntry[] {
  const keystoreDir = getKeystoreDir(stateDir);
  const config = readKeystoreConfig(keystoreDir);
  return config.wallets;
}

/**
 * 获取默认钱包
 */
export function getDefaultWallet(stateDir?: string): KeystoreEntry | undefined {
  const keystoreDir = getKeystoreDir(stateDir);
  const config = readKeystoreConfig(keystoreDir);
  if (!config.defaultAddress) {
    return config.wallets[0];
  }
  return config.wallets.find(w => w.address.toLowerCase() === config.defaultAddress?.toLowerCase());
}

/**
 * 设置默认钱包
 */
export function setDefaultWallet(address: string, stateDir?: string): void {
  const keystoreDir = getKeystoreDir(stateDir);
  const config = readKeystoreConfig(keystoreDir);

  const wallet = config.wallets.find(w => w.address.toLowerCase() === address.toLowerCase());
  if (!wallet) {
    throw new WalletError(`钱包不存在: ${address}`, 'WALLET_NOT_FOUND');
  }

  // 更新所有钱包的isDefault状态
  config.wallets.forEach(w => {
    w.isDefault = w.address.toLowerCase() === address.toLowerCase();
  });
  config.defaultAddress = address;

  writeKeystoreConfig(keystoreDir, config);
}

/**
 * 删除钱包
 */
export function deleteKeystoreWallet(address: string, stateDir?: string): void {
  const keystoreDir = getKeystoreDir(stateDir);
  const config = readKeystoreConfig(keystoreDir);

  const index = config.wallets.findIndex(w => w.address.toLowerCase() === address.toLowerCase());
  if (index === -1) {
    throw new WalletError(`钱包不存在: ${address}`, 'WALLET_NOT_FOUND');
  }

  config.wallets.splice(index, 1);

  // 删除 Keystore 文件
  const keystorePath = join(keystoreDir, `${address}.json`);
  if (existsSync(keystorePath)) {
    try {
      // 注意：在实际生产环境中应该安全删除文件（覆盖内容）
      const fs = require('fs');
      fs.unlinkSync(keystorePath);
    } catch {
      // 忽略删除错误
    }
  }

  // 如果删除的是默认钱包，设置新的默认钱包
  if (address.toLowerCase() === config.defaultAddress?.toLowerCase()) {
    if (config.wallets.length > 0) {
      config.defaultAddress = config.wallets[0].address;
      config.wallets[0].isDefault = true;
    } else {
      delete config.defaultAddress;
    }
  }

  writeKeystoreConfig(keystoreDir, config);
}

/**
 * 重命名钱包
 */
export function renameKeystoreWallet(address: string, newName: string, stateDir?: string): void {
  const keystoreDir = getKeystoreDir(stateDir);
  const config = readKeystoreConfig(keystoreDir);

  const wallet = config.wallets.find(w => w.address.toLowerCase() === address.toLowerCase());
  if (!wallet) {
    throw new WalletError(`钱包不存在: ${address}`, 'WALLET_NOT_FOUND');
  }

  wallet.name = newName;
  writeKeystoreConfig(keystoreDir, config);
}
