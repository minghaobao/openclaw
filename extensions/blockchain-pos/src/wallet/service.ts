import type { BlockchainConfig } from '../config-schema.js';
import type { PluginLogger } from '../shared/logger.js';
import type { WalletAccount, WalletPermission, WalletRole } from './types.js';
import { decryptSecret, encryptSecret } from './crypto.js';
import { WalletStore } from './store.js';

const ROLE_PERMISSIONS: Record<WalletRole, WalletPermission[]> = {
  owner: ['wallet.read', 'wallet.write', 'wallet.sign', 'wallet.send', 'explorer.read', 'chain.read', 'assistant.use'],
  admin: ['wallet.read', 'wallet.write', 'wallet.send', 'explorer.read', 'chain.read', 'assistant.use'],
  operator: ['wallet.read', 'wallet.send', 'explorer.read', 'chain.read', 'assistant.use'],
  viewer: ['wallet.read', 'explorer.read', 'chain.read', 'assistant.use']
};

export class WalletService {
  private readonly config: BlockchainConfig | undefined;
  private readonly logger: PluginLogger;
  private readonly store: WalletStore;

  constructor(params: { config: BlockchainConfig | undefined; logger: PluginLogger; store: WalletStore }) {
    this.config = params.config;
    this.logger = params.logger;
    this.store = params.store;
  }

  async listAccounts(actorId: string): Promise<WalletAccount[]> {
    await this.requirePermission(actorId, 'wallet.read');
    return await this.store.listAccounts();
  }

  async importAccount(params: { actorId: string; name: string; privateKey: string }): Promise<WalletAccount> {
    await this.requirePermission(params.actorId, 'wallet.write');
    if (!params.privateKey.startsWith('0x') || params.privateKey.length < 66) {
      throw new Error('无效的私钥格式');
    }
    const masterKey = this.resolveMasterKey();
    const { Wallet } = await import('ethers');
    const wallet = new Wallet(params.privateKey);
    const encrypted = encryptSecret(params.privateKey, masterKey);
    const account = await this.store.insertAccount({
      name: params.name,
      address: wallet.address,
      encryptedPrivateKey: encrypted
    });
    await this.store.insertAuditLog({
      actorId: params.actorId,
      action: 'wallet.import',
      target: account.id,
      result: 'success',
      metadata: { address: wallet.address }
    });
    return account;
  }

  async setDefaultAccount(actorId: string, accountId: string): Promise<void> {
    await this.requirePermission(actorId, 'wallet.write');
    await this.store.setDefaultAccount(accountId);
    await this.store.insertAuditLog({
      actorId,
      action: 'wallet.setDefault',
      target: accountId,
      result: 'success'
    });
  }

  async getDefaultAccount(actorId: string): Promise<WalletAccount | null> {
    await this.requirePermission(actorId, 'wallet.read');
    return await this.store.getDefaultAccount();
  }

  async getPrivateKey(actorId: string, accountId: string): Promise<string> {
    await this.requirePermission(actorId, 'wallet.sign');
    const encrypted = await this.store.getEncryptedPrivateKey(accountId);
    if (!encrypted) {
      throw new Error('未找到钱包私钥');
    }
    return decryptSecret(encrypted, this.resolveMasterKey());
  }

  async listAuditLogs(actorId: string, limit: number): Promise<Array<Record<string, unknown>>> {
    await this.requirePermission(actorId, 'wallet.read');
    return await this.store.listAuditLogs(limit);
  }

  async ensureActorRole(actorId: string, role: WalletRole): Promise<void> {
    await this.store.upsertActorRole(actorId, role);
  }

  async resolveActorPermissions(actorId: string): Promise<WalletPermission[]> {
    const role = await this.store.getActorRole(actorId);
    const resolvedRole: WalletRole = role ?? 'viewer';
    return ROLE_PERMISSIONS[resolvedRole];
  }

  async ensurePermission(actorId: string, permission: WalletPermission): Promise<void> {
    await this.requirePermission(actorId, permission);
  }

  private async requirePermission(actorId: string, permission: WalletPermission): Promise<void> {
    const permissions = await this.resolveActorPermissions(actorId);
    if (!permissions.includes(permission)) {
      await this.store.insertAuditLog({
        actorId,
        action: permission,
        result: 'denied'
      });
      throw new Error('权限不足');
    }
  }

  private resolveMasterKey(): string {
    const key = this.config?.wallets?.masterKey ?? process.env.OPENCLAW_WALLET_MASTER_KEY;
    if (!key) {
      this.logger.warn('未设置钱包主密钥,无法执行私钥操作');
      throw new Error('缺少钱包主密钥');
    }
    return key;
  }
}
