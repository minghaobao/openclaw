import { JsonRpcProvider, Wallet, Contract, parseEther } from 'ethers';
import type { DouConfig } from '../types.js';

export interface Logger {
  info(message: string): void;
  debug(message: string): void;
  warn(message: string): void;
  error(message: string): void;
}

const noopLogger: Logger = {
  info: () => {},
  debug: () => {},
  warn: () => {},
  error: () => {},
};

/**
 * 钱包提供者
 */
export class WalletProvider {
  private provider: JsonRpcProvider;
  private wallet?: Wallet;
  private logger: Logger;

  constructor(private config: DouConfig, logger?: Logger) {
    this.logger = logger || noopLogger;
    // 使用 RPC URL 或默认测试网 RPC
    const rpcUrl = config.rpcUrl || 'https://rpc-testnet.ruleos.com';
    this.provider = new JsonRpcProvider(rpcUrl);

    // 如果配置了私钥,创建钱包
    if (config.walletPrivateKey) {
      this.wallet = new Wallet(config.walletPrivateKey, this.provider);
    }
  }

  /**
   * 获取钱包地址
   */
  getAddress(): string {
    if (!this.wallet) {
      throw new Error('钱包未配置,请先配置 walletPrivateKey');
    }
    return this.wallet.address;
  }

  /**
   * 获取钱包实例
   */
  getWallet(): Wallet {
    if (!this.wallet) {
      throw new Error('钱包未配置,请先配置 walletPrivateKey');
    }
    return this.wallet;
  }

  /**
   * 获取 Provider
   */
  getProvider(): JsonRpcProvider {
    return this.provider;
  }

  /**
   * 查询余额
   */
  async getBalance(address?: string): Promise<bigint> {
    const addr = address || this.getAddress();
    return this.provider.getBalance(addr);
  }

  /**
   * 查询区块高度
   */
  async getBlockNumber(): Promise<number> {
    return this.provider.getBlockNumber();
  }

  /**
   * 等待交易确认
   */
  async waitForTransaction(txHash: string, confirmations = 1) {
    this.logger.info(`等待交易确认: ${txHash}`);
    const receipt = await this.provider.waitForTransaction(txHash, confirmations);

    if (receipt?.status === 1) {
      this.logger.info(`交易已确认! Gas 消耗: ${receipt.gasUsed.toString()}`);
    } else {
      this.logger.warn(`交易失败!`);
    }

    return receipt;
  }

  /**
   * 发送 ETH
   */
  async sendEth(to: string, amount: string) {
    const wallet = this.getWallet();

    this.logger.info(`发送 ${amount} ETH 到 ${to}`);

    const tx = await wallet.sendTransaction({
      to,
      value: parseEther(amount),
    });

    this.logger.info(`交易哈希: ${tx.hash}`);
    return tx;
  }

  /**
   * 调用合约方法 (只读)
   */
  async callContract(
    contractAddress: string,
    abi: any[],
    method: string,
    args: any[] = [],
  ) {
    const contract = new Contract(contractAddress, abi, this.provider);
    return contract[method](...args);
  }

  /**
   * 调用合约方法 (写入,需要签名)
   */
  async writeContract(
    contractAddress: string,
    abi: any[],
    method: string,
    args: any[] = [],
    value?: bigint,
  ) {
    const wallet = this.getWallet();
    const contract = new Contract(contractAddress, abi, wallet);

    this.logger.debug(`调用合约: ${contractAddress}`);
    this.logger.debug(`方法: ${method}`);
    this.logger.debug(
      `参数: ${JSON.stringify(args, (_, v) => (typeof v === 'bigint' ? v.toString() : v))}`,
    );

    const tx = await contract[method](...args, value ? { value } : {});

    this.logger.info(`交易哈希: ${tx.hash}`);
    return tx;
  }

  /**
   * 估算 Gas
   */
  async estimateGas(
    contractAddress: string,
    abi: any[],
    method: string,
    args: any[] = [],
  ) {
    const wallet = this.getWallet();
    const contract = new Contract(contractAddress, abi, wallet);

    const gasEstimate = await contract[method].estimateGas(...args);
    return gasEstimate;
  }
}

/**
 * 创建钱包提供者
 */
export function createWalletProvider(config: DouConfig, logger?: Logger): WalletProvider {
  return new WalletProvider(config, logger);
}
