/**
 * DOU 组织合约地址解析器
 *
 * 每个 DOU 组织有独立的合约实例,需要通过 API 或链上查询获取合约地址
 */

import type { WalletProvider } from '../wallet/provider.js';
import type { DouApiClient } from '../client/api-client.js';
import type { DOUContracts } from './abis.js';
import { DOU_TOKEN_ABI } from './abis.js';

/**
 * DOU 合约地址解析器
 */
export class DOUContractResolver {
  constructor(
    private apiClient: DouApiClient,
    private walletProvider?: WalletProvider,
  ) {}

  /**
   * 通过 API 获取 DOU 组织的合约地址
   */
  async getContractsByAPI(douCode: string): Promise<DOUContracts | null> {
    try {
      const detail = await this.apiClient.getDOUDetail(douCode);

      // API 响应中可能包含合约地址字段
      // 需要根据实际 API 响应调整
      const contracts: DOUContracts = {
        token: detail.tokenAddress,
        governance: (detail as any).governanceAddress || '',
        quest: (detail as any).questAddress || '',
        committee: (detail as any).committeeAddress || '',
        vote: (detail as any).voteAddress || '',
        vault: (detail as any).vaultAddress,
        tokenPool: (detail as any).tokenPoolAddress,
      };

      // 检查是否获取到了关键合约地址
      if (!contracts.governance || !contracts.quest) {
        // API 未返回完整合约地址时从链上查询
        return this.getContractsByToken(detail.tokenAddress);
      }

      return contracts;
    } catch (error) {
      // error('从 API 获取合约地址失败:', error);
      return null;
    }
  }

  /**
   * 通过 DOU Token 合约查询组织的合约地址
   *
   * DOU Token 合约通常包含指向其他合约的引用
   */
  async getContractsByToken(tokenAddress: string): Promise<DOUContracts | null> {
    if (!this.walletProvider) {
      throw new Error('需要 WalletProvider 才能查询链上数据');
    }

    try {
      // 查询 Token 合约的关联合约地址
      // 注意: 需要根据实际合约的 getter 函数调整
      const [governance, quest, committee, vote] = await Promise.all([
        this.safeCall(tokenAddress, 'governance'),
        this.safeCall(tokenAddress, 'quest'),
        this.safeCall(tokenAddress, 'committee'),
        this.safeCall(tokenAddress, 'vote'),
      ]);

      const contracts: DOUContracts = {
        token: tokenAddress,
        governance: governance || '',
        quest: quest || '',
        committee: committee || '',
        vote: vote || '',
      };

      return contracts;
    } catch (error) {
      // error('从链上查询合约地址失败:', error);
      return null;
    }
  }

  /**
   * 安全调用合约函数,失败时返回 null
   */
  private async safeCall(
    contractAddress: string,
    functionName: string,
  ): Promise<string | null> {
    if (!this.walletProvider) {
      return null;
    }

    try {
      const result = await this.walletProvider.callContract(
        contractAddress,
        DOU_TOKEN_ABI,
        functionName,
        [],
      );
      return result as string;
    } catch (error) {
      // 如果函数不存在或调用失败,返回 null
      return null;
    }
  }

  /**
   * 获取 DOU 合约地址 (优先使用 API,失败时尝试链上查询)
   */
  async resolveContracts(douCodeOrToken: string): Promise<DOUContracts | null> {
    // 判断是 code 还是 token 地址
    const isAddress = douCodeOrToken.startsWith('0x') && douCodeOrToken.length === 42;

    if (isAddress) {
      // 直接使用 token 地址查询
      return this.getContractsByToken(douCodeOrToken);
    }

    // 使用 code 先从 API 查询
    const contracts = await this.getContractsByAPI(douCodeOrToken);

    if (contracts) {
      return contracts;
    }

    // API 失败,尝试从 API 获取 token 地址后再查询链上
    try {
      const detail = await this.apiClient.getDOUDetail(douCodeOrToken);
      return this.getContractsByToken(detail.tokenAddress);
    } catch (error) {
      // error('无法解析 DOU 合约地址:', error);
      return null;
    }
  }
}

/**
 * 创建 DOU 合约解析器实例
 */
export function createDOUResolver(
  apiClient: DouApiClient,
  walletProvider?: WalletProvider,
): DOUContractResolver {
  return new DOUContractResolver(apiClient, walletProvider);
}
