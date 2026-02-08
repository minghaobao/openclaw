/**
 * 龙头请求参数
 */
export type FaucetRequestParams = {
  address: string;
  chainId?: number;
};

/**
 * 龙头响应
 */
export type FaucetResponse = {
  success: boolean;
  txHash?: string;
  amount?: string;
  message?: string;
  retryAfter?: number;
};

/**
 * 龙头 endpoint 配置
 */
export type FaucetEndpoint = {
  name: string;
  url: string;
  buildBody: (params: FaucetRequestParams) => Record<string, unknown>;
};

/**
 * 龙头客户端配置
 */
export type FaucetClientConfig = {
  /** 基础 API URL */
  baseUrl: string;
  /** Chain ID */
  chainId: number;
  /** 请求超时（毫秒），默认 30000 */
  timeoutMs: number;
  /** 交易确认等待超时（毫秒），默认 120000 */
  confirmTimeoutMs: number;
};
