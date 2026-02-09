import { JsonRpcProvider, Wallet, formatUnits } from 'ethers';
import type { BlockchainConfig } from '../config-schema.js';
import type { BlockchainInfo } from '../types.js';
import type { PluginLogger } from '../shared/logger.js';

export class BlockchainRpcClient {
  private readonly config: BlockchainConfig | undefined;
  private readonly logger: PluginLogger;
  private provider: JsonRpcProvider | null = null;

  constructor(config: BlockchainConfig | undefined, logger: PluginLogger) {
    this.config = config;
    this.logger = logger;
  }

  getProvider(): JsonRpcProvider {
    if (!this.provider) {
      const rpcUrl = this.config?.rpcUrl ?? 'http://localhost:18545';
      this.provider = new JsonRpcProvider(rpcUrl);
    }

    return this.provider;
  }

  getSigner(): Wallet {
    const privateKey = this.config?.wallet?.privateKey;
    if (!privateKey) {
      throw new Error('缺少钱包私钥配置');
    }

    return new Wallet(privateKey, this.getProvider());
  }

  async getBlockchainInfo(): Promise<BlockchainInfo> {
    const provider = this.getProvider();
    const [blockNumber, network, gasPrice, peerCountHex] = await Promise.all([
      provider.getBlockNumber(),
      provider.getNetwork(),
      provider.getGasPrice(),
      provider.send('net_peerCount', [])
    ]);

    return {
      blockNumber,
      chainId: Number(network.chainId),
      gasPrice: formatUnits(gasPrice, 'gwei'),
      peerCount: Number.parseInt(peerCountHex, 16)
    };
  }

  async getLatestBlockNumber(): Promise<number> {
    return await this.getProvider().getBlockNumber();
  }

  async ensureRpcReady(): Promise<void> {
    try {
      await this.getProvider().getBlockNumber();
    } catch (error) {
      this.logger.error(`RPC连接失败: ${String(error)}`);
      throw error;
    }
  }
}
