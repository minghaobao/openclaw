/**
 * 区块链节点状态
 */
export type NodeStatus = {
  running: boolean;
  startedAt: string;
  health: 'healthy' | 'unhealthy' | 'starting' | 'unknown';
  uptime?: number;
};

/**
 * 区块链基础信息
 */
export type BlockchainInfo = {
  blockNumber: number;
  chainId: number;
  gasPrice?: string;
  peerCount?: number;
};

/**
 * 质押信息
 */
export type StakeInfo = {
  walletAddress: string;
  stakedBalance: string;
  pendingRewards: string;
  unit: string;
};

/**
 * 质押记录
 */
export type StakingRecord = {
  id: number;
  walletAddress: string;
  amount: string;
  txHash: string;
  stakedAt: Date;
  status: 'active' | 'unstaked' | 'pending';
};

/**
 * 奖励领取记录
 */
export type RewardClaim = {
  id: number;
  walletAddress: string;
  rewardAmount: string;
  txHash: string;
  claimedAt: Date;
};

/**
 * 交易结果
 */
export type TransactionResult = {
  success: boolean;
  txHash?: string;
  error?: string;
};
