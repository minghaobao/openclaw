import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StakingService } from '../src/staking/service.js';
import type { PluginLogger } from '../src/shared/logger.js';

const getAddress = vi.fn();

const mockRpc = {
  getSigner: () => ({ getAddress })
} as any;

const mockDb = {
  getStakeSummary: vi.fn(),
  insertStakeRecord: vi.fn(),
  updateStakeStatus: vi.fn(),
  insertRewardClaim: vi.fn(),
  listHistory: vi.fn()
} as any;

const logger: PluginLogger = {
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
  debug: vi.fn()
};

const stakeMock = {
  getStakedBalance: vi.fn(),
  getPendingRewards: vi.fn(),
  stake: vi.fn(),
  withdraw: vi.fn(),
  claimRewards: vi.fn()
};

vi.mock('../src/staking/contract.js', () => {
  return {
    StakingContractClient: class MockClient {
      getStakedBalance = stakeMock.getStakedBalance;
      getPendingRewards = stakeMock.getPendingRewards;
      stake = stakeMock.stake;
      withdraw = stakeMock.withdraw;
      claimRewards = stakeMock.claimRewards;
    }
  };
});

vi.mock('ethers', () => {
  return {
    parseEther: (value: string) => BigInt(Number(value) * 1e18)
  };
});

describe('StakingService', () => {
  beforeEach(() => {
    getAddress.mockReset();
    mockDb.getStakeSummary.mockReset();
    mockDb.insertStakeRecord.mockReset();
    mockDb.updateStakeStatus.mockReset();
    mockDb.insertRewardClaim.mockReset();
    mockDb.listHistory.mockReset();
    stakeMock.getStakedBalance.mockReset();
    stakeMock.getPendingRewards.mockReset();
    stakeMock.stake.mockReset();
    stakeMock.withdraw.mockReset();
    stakeMock.claimRewards.mockReset();
  });

  it('返回质押概览', async () => {
    getAddress.mockResolvedValue('0xabc');
    mockDb.getStakeSummary.mockResolvedValue({ totalStaked: '10', totalRewards: '2' });
    stakeMock.getStakedBalance.mockResolvedValue('0');
    stakeMock.getPendingRewards.mockResolvedValue('0');

    const service = new StakingService({
      config: { staking: { contractAddress: '0xcontract' } },
      logger,
      rpc: mockRpc,
      db: mockDb
    });

    const info = await service.getStakeInfo();
    expect(info.walletAddress).toBe('0xabc');
    expect(info.stakedBalance).toBe('10');
    expect(info.pendingRewards).toBe('2');
  });

  it('执行质押并写入记录', async () => {
    getAddress.mockResolvedValue('0xabc');
    stakeMock.stake.mockResolvedValue({ txHash: '0xtx' });

    const service = new StakingService({
      config: { staking: { contractAddress: '0xcontract' } },
      logger,
      rpc: mockRpc,
      db: mockDb
    });

    const result = await service.deposit('1');
    expect(result.success).toBe(true);
    expect(mockDb.insertStakeRecord).toHaveBeenCalled();
    expect(mockDb.updateStakeStatus).toHaveBeenCalledWith('0xtx', 'active');
  });
});
