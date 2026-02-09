import { Pool } from 'pg';
import type { BlockchainConfig } from '../config-schema.js';
import type { PluginLogger } from '../shared/logger.js';
import type { WalletAccount, WalletActor, WalletRole } from './types.js';

export class WalletStore {
  private readonly config: BlockchainConfig | undefined;
  private readonly logger: PluginLogger;
  private pool: Pool | null = null;

  constructor(config: BlockchainConfig | undefined, logger: PluginLogger) {
    this.config = config;
    this.logger = logger;
  }

  async listAccounts(): Promise<WalletAccount[]> {
    const pool = this.getPool();
    const result = await pool.query(
      'SELECT id, name, address, is_default AS "isDefault", created_at AS "createdAt" FROM wallet_accounts ORDER BY created_at ASC'
    );
    return result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      address: row.address,
      isDefault: row.isDefault,
      createdAt: new Date(row.createdAt).toISOString()
    }));
  }

  async insertAccount(params: {
    name: string;
    address: string;
    encryptedPrivateKey: string;
  }): Promise<WalletAccount> {
    const pool = this.getPool();
    const result = await pool.query(
      `
      INSERT INTO wallet_accounts (name, address, encrypted_private_key)
      VALUES ($1, $2, $3)
      RETURNING id, name, address, is_default AS "isDefault", created_at AS "createdAt"
      `,
      [params.name, params.address, params.encryptedPrivateKey]
    );

    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      address: row.address,
      isDefault: row.isDefault,
      createdAt: new Date(row.createdAt).toISOString()
    };
  }

  async setDefaultAccount(accountId: string): Promise<void> {
    const pool = this.getPool();
    await pool.query('UPDATE wallet_accounts SET is_default = false');
    await pool.query('UPDATE wallet_accounts SET is_default = true WHERE id = $1', [accountId]);
  }

  async getDefaultAccount(): Promise<WalletAccount | null> {
    const pool = this.getPool();
    const result = await pool.query(
      'SELECT id, name, address, is_default AS "isDefault", created_at AS "createdAt" FROM wallet_accounts WHERE is_default = true LIMIT 1'
    );
    if (result.rowCount === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      address: row.address,
      isDefault: row.isDefault,
      createdAt: new Date(row.createdAt).toISOString()
    };
  }

  async getEncryptedPrivateKey(accountId: string): Promise<string | null> {
    const pool = this.getPool();
    const result = await pool.query('SELECT encrypted_private_key FROM wallet_accounts WHERE id = $1', [accountId]);
    return result.rows[0]?.encrypted_private_key ?? null;
  }

  async upsertActorRole(actorId: string, role: WalletRole): Promise<WalletActor> {
    const pool = this.getPool();
    const result = await pool.query(
      `
      INSERT INTO wallet_permissions (actor_id, role)
      VALUES ($1, $2)
      ON CONFLICT (actor_id) DO UPDATE SET role = EXCLUDED.role
      RETURNING actor_id AS "actorId", role
      `,
      [actorId, role]
    );

    return {
      actorId: result.rows[0].actorId,
      role: result.rows[0].role,
      permissions: []
    };
  }

  async getActorRole(actorId: string): Promise<WalletRole | null> {
    const pool = this.getPool();
    const result = await pool.query('SELECT role FROM wallet_permissions WHERE actor_id = $1', [actorId]);
    return result.rows[0]?.role ?? null;
  }

  async insertAuditLog(params: {
    actorId: string;
    action: string;
    target?: string | null;
    result: 'success' | 'denied' | 'error';
    metadata?: Record<string, unknown> | null;
  }): Promise<void> {
    const pool = this.getPool();
    await pool.query(
      `
      INSERT INTO wallet_audit_logs (actor_id, action, target, result, metadata)
      VALUES ($1, $2, $3, $4, $5)
      `,
      [params.actorId, params.action, params.target ?? null, params.result, params.metadata ?? null]
    );
  }

  async listAuditLogs(limit: number): Promise<Array<Record<string, unknown>>> {
    const pool = this.getPool();
    const result = await pool.query(
      `
      SELECT actor_id AS "actorId", action, target, result, metadata, created_at AS "createdAt"
      FROM wallet_audit_logs
      ORDER BY created_at DESC
      LIMIT $1
      `,
      [limit]
    );

    return result.rows.map((row) => ({
      ...row,
      createdAt: new Date(row.createdAt).toISOString()
    }));
  }

  private getPool(): Pool {
    if (!this.pool) {
      const dbConfig = this.config?.database;
      if (!dbConfig) {
        throw new Error('缺少数据库配置');
      }

      this.pool = new Pool({
        host: dbConfig.host,
        port: dbConfig.port,
        database: dbConfig.database,
        user: dbConfig.user,
        password: dbConfig.password
      });

      this.pool.on('error', (error) => {
        this.logger.error(`数据库连接错误: ${String(error)}`);
      });
    }

    return this.pool;
  }
}
