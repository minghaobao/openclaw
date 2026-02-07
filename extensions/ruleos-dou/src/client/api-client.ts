import type {
  DouConfig,
  DouToken,
  DOU,
  TokenListParams,
  TokenDetailParams,
  KlineDataPoint,
  KlineHistoryParams,
  PaginatedResponse,
} from '../types.js';

/**
 * DOU API 客户端接口
 */
export type DouApiClient = {
  // Token 查询
  listTokens: (params?: TokenListParams) => Promise<PaginatedResponse<DouToken>>;
  getTokenDetail: (params: TokenDetailParams) => Promise<DouToken>;
  getTokenVolume: (params: TokenDetailParams) => Promise<{ volume24h: number }>;

  // DOU 查询
  getDOUDetail: (code: string) => Promise<DOU>;
  listDOUTokens: (douId: number) => Promise<DouToken[]>;

  // K 线数据
  getKlineHistory: (params: KlineHistoryParams) => Promise<KlineDataPoint[]>;

  // 配置查询
  getOrganizationConfig: () => Promise<unknown>;
};

/**
 * 创建 DOU API 客户端
 */
export const createDouApiClient = (config: DouConfig): DouApiClient => {
  const baseUrl = config.apiBaseUrl.replace(/\/$/, '');

  /**
   * 通用 API 请求封装
   */
  const fetchApi = async <T>(
    path: string,
    init?: RequestInit,
  ): Promise<T> => {
    const url = `${baseUrl}${path}`;
    const response = await fetch(url, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        'token': 'undefined',
        'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
        'Referer': 'https://dou-testnet.ruleos.com/explore/token',
        ...(init?.headers ?? {}),
      },
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(
        `DOU API ${response.status} ${response.statusText}: ${text.slice(0, 200)}`,
      );
    }

    return response.json() as Promise<T>;
  };

  return {
    /**
     * 获取 Token 列表
     */
    listTokens: async (params = {}) => {
      const path = `/launch-api/v2/tokeninfo/tokens`;

      const requestBody = {
        chainid: 0,
        mode: 'BondingCurve',
        userAddress: '0x0000000000000000000000000000000000000000',
        order: 'desc',
        orderColumn: 'deployTime',
        onlyFairLaunch: false,
        lockedBeginLiq: false,
        complet: 0,
        tokens: [],
        page: params.page ?? 1,
        size: params.limit ?? 20,
        favorite: false,
        hotToken: true,
        position: false,
      };

      const response = await fetchApi<{
        code: number;
        msg: string;
        data: { tokens: DouToken[]; total: number };
      }>(path, {
        method: 'POST',
        body: JSON.stringify(requestBody),
      });

      if (response.code !== 200) {
        throw new Error(`API Error ${response.code}: ${response.msg}`);
      }

      return {
        items: response.data.tokens,
        total: response.data.total,
        page: params.page ?? 1,
        limit: params.limit ?? 20,
      };
    },

    /**
     * 获取 Token 详情
     */
    getTokenDetail: async ({ chainId, tokenAddr }) => {
      const path = `/launch-api/v1/tokeninfo/tokendetail?chainid=${chainId}&tokenAddr=${tokenAddr}`;
      return fetchApi<DouToken>(path);
    },

    /**
     * 获取 Token 交易量
     */
    getTokenVolume: async ({ chainId, tokenAddr }) => {
      const path = `/launch-api/v1/tokeninfo/tokendetail/volume?chainid=${chainId}&tokenAddr=${tokenAddr}`;
      return fetchApi<{ volume24h: number }>(path);
    },

    /**
     * 获取 DOU 详情
     */
    getDOUDetail: async (code) => {
      const path = `/api/v1/organization/detail?code=${code}`;
      return fetchApi<DOU>(path);
    },

    /**
     * 获取 DOU 的 Token 列表
     */
    listDOUTokens: async (douId) => {
      const path = `/api/v1/organization/token/list?orgId=${douId}`;
      const response = await fetchApi<{ items: DouToken[] }>(path);
      return response.items;
    },

    /**
     * 获取 K 线历史数据
     */
    getKlineHistory: async ({ chainId, tokenAddress, from, to, period }) => {
      const path =
        `/launch-api/v1/kline/history?` +
        `chain_id=${chainId}&` +
        `token_address=${tokenAddress}&` +
        `from=${from}&` +
        `to=${to}&` +
        `period=${period}`;

      const response = await fetchApi<{ data: KlineDataPoint[] }>(path);
      return response.data;
    },

    /**
     * 获取组织配置
     */
    getOrganizationConfig: async () => {
      const path = `/api/v1/organization/config`;
      return fetchApi<unknown>(path, { method: 'POST' });
    },
  };
};
