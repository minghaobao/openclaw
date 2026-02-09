import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BlockchainDatabase } from '../src/storage/database.js';
import type { PluginLogger } from '../src/shared/logger.js';

const query = vi.fn();
const on = vi.fn();

vi.mock('pg', () => {
  return {
    Pool: class MockPool {
      query = query;
      on = on;
    }
  };
});

const logger: PluginLogger = {
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
  debug: vi.fn()
};

describe('BlockchainDatabase', () => {
  beforeEach(() => {
    query.mockReset();
    on.mockReset();
  });

  it('读取质押汇总', async () => {
    query
      .mockResolvedValueOnce({ rows: [{ total_staked: '100' }] })
      .mockResolvedValueOnce({ rows: [{ total_rewards: '25' }] });

    const db = new BlockchainDatabase({
      database: {
        host: 'localhost',
        port: 5432,
        database: 'openclaw_blockchain',
        user: 'openclaw',
        password: 'x'
      }
    }, logger);

    const summary = await db.getStakeSummary('0xabc');
    expect(summary.totalStaked).toBe('100');
    expect(summary.totalRewards).toBe('25');
  });

  it('读取历史记录', async () => {
    query.mockResolvedValueOnce({
      rows: [
        {
          type: 'stake',
          amount: '1',
          txHash: '0x1',
          status: 'active',
          createdAt: '2026-02-08T00:00:00.000Z'
        }
      ]
    });

    const db = new BlockchainDatabase({
      database: {
        host: 'localhost',
        port: 5432,
        database: 'openclaw_blockchain',
        user: 'openclaw',
        password: 'x'
      }
    }, logger);

    const records = await db.listHistory('0xabc', 10);
    expect(records.length).toBe(1);
    expect(records[0].txHash).toBe('0x1');
  });
});
