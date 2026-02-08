import type { FaucetRequestParams, FaucetResponse, FaucetEndpoint, FaucetClientConfig } from './types.js';
import type { WalletProvider } from '../wallet/provider.js';
import {
  FaucetError,
  FaucetRateLimitError,
  FaucetInsufficientError,
  FaucetUnavailableError,
  TimeoutError,
} from '../errors.js';

/**
 * 默认龙头端点列表
 *
 * 来源: 已知的 RuleOS DOU 龙头 API 端点
 */
function getDefaultEndpoints(baseUrl: string): FaucetEndpoint[] {
  return [
    {
      name: '主龙头 API',
      url: `${baseUrl}/api/faucet`,
      buildBody: (params) => ({ address: params.address }),
    },
    {
      name: '备用龙头 API v1',
      url: `${baseUrl}/api/v1/faucet`,
      buildBody: (params) => ({ address: params.address, chainId: params.chainId ?? 801 }),
    },
    {
      name: '备用龙头 API v2',
      url: `${baseUrl}/faucet/claim`,
      buildBody: (params) => ({ walletAddress: params.address }),
    },
  ];
}

const DEFAULT_CONFIG: FaucetClientConfig = {
  baseUrl: 'https://dou-testnet.ruleos.com',
  chainId: 801,
  timeoutMs: 30000,
  confirmTimeoutMs: 120000,
};

/**
 * 龙头客户端
 *
 * 支持自动故障切换：依次尝试多个龙头端点直到成功
 */
export class FaucetClient {
  private readonly config: FaucetClientConfig;
  private readonly endpoints: FaucetEndpoint[];

  constructor(config?: Partial<FaucetClientConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.endpoints = getDefaultEndpoints(this.config.baseUrl);
  }

  /**
   * 请求测试币
   *
   * 自动遍历所有端点直到成功
   */
  async requestTokens(params: FaucetRequestParams): Promise<FaucetResponse> {
    const requestParams: FaucetRequestParams = {
      address: params.address,
      chainId: params.chainId ?? this.config.chainId,
    };

    const errors: Array<{ endpoint: string; error: Error }> = [];

    for (const endpoint of this.endpoints) {
      try {
        return await this.tryEndpoint(endpoint, requestParams);
      } catch (error) {
        errors.push({ endpoint: endpoint.name, error: error as Error });
      }
    }

    // 所有端点都失败了
    const errorSummary = errors
      .map((e) => `  ${e.endpoint}: ${e.error.message}`)
      .join('\n');

    throw new FaucetError(
      `所有龙头端点均失败:\n${errorSummary}`,
      'FAUCET_ALL_ENDPOINTS_FAILED',
      { errors: errors.map((e) => ({ endpoint: e.endpoint, message: e.error.message })) },
    );
  }

  /**
   * 请求测试币并等待交易确认
   */
  async requestAndConfirm(
    params: FaucetRequestParams,
    walletProvider: WalletProvider,
  ): Promise<FaucetResponse & { confirmed: boolean }> {
    const result = await this.requestTokens(params);

    if (!result.txHash) {
      return { ...result, confirmed: false };
    }

    try {
      const receipt = await Promise.race([
        walletProvider.waitForTransaction(result.txHash),
        new Promise<never>((_, reject) =>
          setTimeout(
            () => reject(new TimeoutError('龙头交易确认', this.config.confirmTimeoutMs)),
            this.config.confirmTimeoutMs,
          ),
        ),
      ]);

      return {
        ...result,
        confirmed: receipt?.status === 1,
      };
    } catch (error) {
      if (error instanceof TimeoutError) {
        throw error;
      }
      throw new FaucetError(
        `等待龙头交易确认失败: ${(error as Error).message}`,
        'FAUCET_CONFIRM_FAILED',
        { txHash: result.txHash },
      );
    }
  }

  /**
   * 检查地址余额是否充足
   */
  async needsFunding(
    address: string,
    walletProvider: WalletProvider,
    minBalanceWei: bigint = 100000000000000000n, // 0.1 ETH
  ): Promise<boolean> {
    const balance = await walletProvider.getBalance(address);
    return balance < minBalanceWei;
  }

  private async tryEndpoint(
    endpoint: FaucetEndpoint,
    params: FaucetRequestParams,
  ): Promise<FaucetResponse> {
    const body = endpoint.buildBody(params);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeoutMs);

    try {
      const response = await fetch(endpoint.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'RuleOS-DOU-ClawdBot/1.0',
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (response.status === 429) {
        const retryAfter = response.headers.get('Retry-After');
        throw new FaucetRateLimitError(retryAfter ? Number(retryAfter) : undefined);
      }

      if (response.status === 503 || response.status === 502) {
        throw new FaucetUnavailableError(endpoint.url);
      }

      if (!response.ok) {
        const text = await response.text();
        throw new FaucetError(
          `龙头请求失败 (${response.status}): ${text.slice(0, 200)}`,
          'FAUCET_REQUEST_FAILED',
          { statusCode: response.status, endpoint: endpoint.url },
        );
      }

      const data = (await response.json()) as Record<string, unknown>;

      return this.parseResponse(data);
    } catch (error) {
      if (error instanceof FaucetError) {
        throw error;
      }
      if ((error as Error).name === 'AbortError') {
        throw new TimeoutError(`龙头请求 ${endpoint.name}`, this.config.timeoutMs);
      }
      throw new FaucetUnavailableError(endpoint.url);
    } finally {
      clearTimeout(timeoutId);
    }
  }

  private parseResponse(data: Record<string, unknown>): FaucetResponse {
    // 处理各种可能的响应格式
    const success =
      data.success === true || data.status === true || data.code === 200 || data.code === 0;

    const txHash = (
      data.txHash ?? data.tx_hash ?? data.transactionHash ?? data.hash
    ) as string | undefined;
    const amount = (data.amount ?? data.value) as string | undefined;
    const message = (data.message ?? data.msg) as string | undefined;

    if (!success && message?.toLowerCase().includes('insufficient')) {
      throw new FaucetInsufficientError();
    }

    if (!success && (message?.toLowerCase().includes('rate') || message?.toLowerCase().includes('limit'))) {
      throw new FaucetRateLimitError();
    }

    return { success, txHash, amount, message };
  }
}

/**
 * 创建龙头客户端
 */
export function createFaucetClient(config?: Partial<FaucetClientConfig>): FaucetClient {
  return new FaucetClient(config);
}
