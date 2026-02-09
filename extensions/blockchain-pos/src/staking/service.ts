import { parseEther } from 'ethers';
import type { BlockchainConfig } from '../config-schema.js';
import type { StakeInfo, TransactionResult } from '../types.js';
import type { PluginLogger } from '../shared/logger.js';
import type { BlockchainRpcClient } from '../rpc/client.js';
import type { BlockchainDatabase } from '../storage/database.js';
import { StakingContractClient } from './contract.js';

export class StakingService {
  private readonly config: BlockchainConfig | undefined;
  private readonly logger: PluginLogger;
  private readonly rpc: BlockchainRpcClient;
  private readonly db: BlockchainDatabase;

  constructor(params: {
    config: BlockchainConfig | undefined;
    logger: PluginLogger;
    rpc: BlockchainRpcClient;
    db: BlockchainDatabase;
  }) {
    this.config = params.config;
    this.logger = params.logger;
    this.rpc = params.rpc;
    this.db = params.db;
  }

  async getStakeInfo(): Promise<StakeInfo> {
    const walletAddress = await this.resolveWalletAddress();
    const summary = await this.db.getStakeSummary(walletAddress);
    const contract = this.getContractClient();
    const [onchainStaked, pendingRewards] = await Promise.all([
      contract.getStakedBalance(walletAddress),
      contract.getPendingRewards(walletAddress)
    ]);

    return {
      walletAddress,
      stakedBalance: onchainStaked === '0' ? summary.totalStaked : onchainStaked,
      pendingRewards: pendingRewards === '0' ? summary.totalRewards : pendingRewards,
      unit: 'ETH'
    };
  }

  async deposit(amountEth: string): Promise<TransactionResult> {
    const walletAddress = await this.resolveWalletAddress();
    const contract = this.getContractClient();

    try {
      const result = await contract.stake(amountEth);
      await this.db.insertStakeRecord({
        walletAddress,
        amountWei: parseEther(amountEth).toString(),
        txHash: result.txHash,
        status: 'pending'
      });

      await this.db.updateStakeStatus(result.txHash, 'active');
      return { success: true, txHash: result.txHash };
    } catch (error) {
      this.logger.error(`质押失败: ${String(error)}`);
      return { success: false, error: String(error) };
    }
  }

  async withdraw(amountEth: string): Promise<TransactionResult> {
    const walletAddress = await this.resolveWalletAddress();
    const contract = this.getContractClient();

    try {
      const result = await contract.withdraw(amountEth);
      await this.db.insertStakeRecord({
        walletAddress,
        amountWei: parseEther(amountEth).toString(),
        txHash: result.txHash,
        status: 'unstaked'
      });

      return { success: true, txHash: result.txHash };
    } catch (error) {
      this.logger.error(`取回失败: ${String(error)}`);
      return { success: false, error: String(error) };
    }
  }

  async claimRewards(): Promise<TransactionResult> {
    const walletAddress = await this.resolveWalletAddress();
    const contract = this.getContractClient();

    try {
      const result = await contract.claimRewards();
      await this.db.insertRewardClaim({
        walletAddress,
        rewardAmountWei: '0',
        txHash: result.txHash
      });

      return { success: true, txHash: result.txHash };
    } catch (error) {
      this.logger.error(`领取奖励失败: ${String(error)}`);
      return { success: false, error: String(error) };
    }
  }

  async listHistory(limit: number): Promise<ReturnType<BlockchainDatabase['listHistory']>> {
    const walletAddress = await this.resolveWalletAddress();
    return await this.db.listHistory(walletAddress, limit);
  }

  private async resolveWalletAddress(): Promise<string> {
    const configured = this.config?.wallet?.address;
    if (configured) {
      return configured;
    }

    const signer = this.rpc.getSigner();
    return await signer.getAddress();
  }

  private getContractClient(): StakingContractClient {
    const contractAddress = this.config?.staking?.contractAddress;
    if (!contractAddress) {
      throw new Error('缺少质押合约地址配置');
    }

    return new StakingContractClient({
      rpc: this.rpc,
      contractAddress,
      logger: this.logger
    });
  }
}
