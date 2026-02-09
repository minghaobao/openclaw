import { Contract, parseEther, formatEther } from 'ethers';
import type { BlockchainRpcClient } from '../rpc/client.js';
import type { PluginLogger } from '../shared/logger.js';

const STAKING_ABI = [
  'function stake() payable',
  'function withdraw(uint256 amount)',
  'function pendingRewards(address account) view returns (uint256)',
  'function stakedBalance(address account) view returns (uint256)',
  'function claimRewards()'
];

export class StakingContractClient {
  private readonly rpc: BlockchainRpcClient;
  private readonly contractAddress: string;
  private readonly logger: PluginLogger;

  constructor(params: { rpc: BlockchainRpcClient; contractAddress: string; logger: PluginLogger }) {
    this.rpc = params.rpc;
    this.contractAddress = params.contractAddress;
    this.logger = params.logger;
  }

  async getStakedBalance(address: string): Promise<string> {
    try {
      const contract = this.getContract();
      const balance = await contract.stakedBalance(address);
      return formatEther(balance);
    } catch (error) {
      this.logger.warn(`读取质押余额失败: ${String(error)}`);
      return '0';
    }
  }

  async getPendingRewards(address: string): Promise<string> {
    try {
      const contract = this.getContract();
      const rewards = await contract.pendingRewards(address);
      return formatEther(rewards);
    } catch (error) {
      this.logger.warn(`读取待领取奖励失败: ${String(error)}`);
      return '0';
    }
  }

  async stake(amountEth: string): Promise<{ txHash: string }> {
    const contract = this.getContract(true);
    const tx = await contract.stake({ value: parseEther(amountEth) });
    const receipt = await tx.wait();
    return { txHash: receipt?.hash ?? tx.hash };
  }

  async withdraw(amountEth: string): Promise<{ txHash: string }> {
    const contract = this.getContract(true);
    const tx = await contract.withdraw(parseEther(amountEth));
    const receipt = await tx.wait();
    return { txHash: receipt?.hash ?? tx.hash };
  }

  async claimRewards(): Promise<{ txHash: string }> {
    const contract = this.getContract(true);
    const tx = await contract.claimRewards();
    const receipt = await tx.wait();
    return { txHash: receipt?.hash ?? tx.hash };
  }

  private getContract(useSigner = false): Contract {
    const provider = this.rpc.getProvider();
    const signer = useSigner ? this.rpc.getSigner() : undefined;
    return new Contract(this.contractAddress, STAKING_ABI, signer ?? provider);
  }
}
