import { formatEther } from 'ethers';
import type { BlockchainRpcClient } from '../rpc/client.js';
import type { PluginLogger } from '../shared/logger.js';

export class ExplorerService {
  private readonly rpc: BlockchainRpcClient;
  private readonly logger: PluginLogger;

  constructor(params: { rpc: BlockchainRpcClient; logger: PluginLogger }) {
    this.rpc = params.rpc;
    this.logger = params.logger;
  }

  async getBlock(blockNumber: number) {
    const provider = this.rpc.getProvider();
    return await provider.getBlock(blockNumber);
  }

  async getTransaction(hash: string) {
    const provider = this.rpc.getProvider();
    const tx = await provider.getTransaction(hash);
    if (!tx) {
      throw new Error('交易不存在');
    }
    return tx;
  }

  async getTransactionReceipt(hash: string) {
    const provider = this.rpc.getProvider();
    return await provider.getTransactionReceipt(hash);
  }

  async getAddressSummary(address: string) {
    const provider = this.rpc.getProvider();
    const [balance, txCount] = await Promise.all([
      provider.getBalance(address),
      provider.getTransactionCount(address)
    ]);

    return {
      address,
      balance: formatEther(balance),
      txCount
    };
  }

  async tryGetLatestBlockNumber(): Promise<number | null> {
    try {
      return await this.rpc.getLatestBlockNumber();
    } catch (error) {
      this.logger.warn(`读取最新区块失败: ${String(error)}`);
      return null;
    }
  }
}
