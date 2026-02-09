import { Pool } from 'pg';
import type { BlockchainConfig } from '../config-schema.js';
import type { PluginLogger } from '../shared/logger.js';

export type HistoryEntry = {
  type: 'stake' | 'reward';
  amount: string;
  txHash: string;
  status: string;
  createdAt: string;
};

export class BlockchainDatabase {
  private readonly config: BlockchainConfig | undefined;
  private readonly logger: PluginLogger;
  private pool: Pool | null = null;

  constructor(config: BlockchainConfig | undefined, logger: PluginLogger) {
    this.config = config;
    this.logger = logger;
  }

  async getStakeSummary(walletAddress: string): Promise<{ totalStaked: string; totalRewards: string }> {
    const pool = this.getPool();
    const [stakes, rewards] = await Promise.all([
      pool.query(
        'SELECT total_staked FROM active_stakes_summary WHERE wallet_address = $1',
        [walletAddress]
      ),
      pool.query(
        'SELECT total_rewards FROM rewards_summary WHERE wallet_address = $1',
        [walletAddress]
      )
    ]);

    return {
      totalStaked: stakes.rows[0]?.total_staked?.toString() ?? '0',
      totalRewards: rewards.rows[0]?.total_rewards?.toString() ?? '0'
    };
  }

  async listHistory(walletAddress: string, limit: number): Promise<HistoryEntry[]> {
    const pool = this.getPool();
    const result = await pool.query(
      `
      SELECT 'stake' AS type, amount::text AS amount, tx_hash AS "txHash", status, staked_at AS "createdAt"
      FROM staking_records
      WHERE wallet_address = $1
      UNION ALL
      SELECT 'reward' AS type, reward_amount::text AS amount, tx_hash AS "txHash", 'claimed' AS status, claimed_at AS "createdAt"
      FROM reward_claims
      WHERE wallet_address = $1
      ORDER BY "createdAt" DESC
      LIMIT $2
      `,
      [walletAddress, limit]
    );

    return result.rows.map((row) => ({
      type: row.type,
      amount: row.amount,
      txHash: row.txHash,
      status: row.status,
      createdAt: new Date(row.createdAt).toISOString()
    }));
  }

  async insertStakeRecord(params: {
    walletAddress: string;
    amountWei: string;
    txHash: string;
    blockNumber?: number | null;
    status: 'active' | 'unstaked' | 'pending' | 'failed';
  }): Promise<void> {
    const pool = this.getPool();
    await pool.query(
      `
      INSERT INTO staking_records (wallet_address, amount, tx_hash, block_number, status)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (tx_hash) DO NOTHING
      `,
      [params.walletAddress, params.amountWei, params.txHash, params.blockNumber ?? null, params.status]
    );
  }

  async updateStakeStatus(txHash: string, status: 'active' | 'unstaked' | 'pending' | 'failed'): Promise<void> {
    const pool = this.getPool();
    await pool.query('UPDATE staking_records SET status = $1 WHERE tx_hash = $2', [status, txHash]);
  }

  async insertRewardClaim(params: {
    walletAddress: string;
    rewardAmountWei: string;
    txHash: string;
    blockNumber?: number | null;
  }): Promise<void> {
    const pool = this.getPool();
    await pool.query(
      `
      INSERT INTO reward_claims (wallet_address, reward_amount, tx_hash, block_number)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (tx_hash) DO NOTHING
      `,
      [params.walletAddress, params.rewardAmountWei, params.txHash, params.blockNumber ?? null]
    );
  }

  async insertNodeStatus(params: {
    blockNumber: number;
    gasPriceWei: string;
    peerCount: number;
  }): Promise<void> {
    const pool = this.getPool();
    await pool.query(
      `
      INSERT INTO node_status (block_number, gas_price, peer_count, recorded_at)
      VALUES ($1, $2, $3, NOW())
      `,
      [params.blockNumber, params.gasPriceWei, params.peerCount]
    );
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
