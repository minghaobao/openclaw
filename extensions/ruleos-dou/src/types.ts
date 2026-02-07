/**
 * RuleOS DOU 平台类型定义
 */

/**
 * Token 数据结构 (API 响应格式)
 */
export type DouToken = {
  id: number;
  name: string;
  symbol: string;
  description?: string;
  icon?: string;
  totalSupply: number;
  chainID: number;
  tokenAddress: string;
  exchangeAddress: string;
  deployTime: number;

  // 市场数据 (API 返回字符串)
  price: string;
  marketCap: string;
  liquidity: string;
  volumeByOneDay: number;
  volumeBuyByOneDay: number;
  volumeSellByOneDay: number;
  oneMinChange: string;
  fiveMinChange: string;
  oneHourChange: string;
  oneDayChange: string;

  // 其他数据
  pool: number;
  progress: number;
  rsvd: number;
  members: number;
  launchType: string;
  isFavorite: boolean;
  isHot: boolean;
  taskPersent: number;
  taskCount: number;
  treasuryPersent?: number;
  coinPrice: number;
  swapStart: number;
  platAddress: string;
  changeBeforeDeploy: number;
  launchParams?: Record<string, unknown>;
};

/**
 * DOU (去中心化组织) 数据结构
 */
export type DOU = {
  id: number;
  code: string;
  name: string;
  description: string;
  avatar?: string;
  banner?: string;

  // Token 信息
  tokenAddress: string;
  tokenName: string;
  tokenSymbol: string;

  // 成员信息
  memberCount: number;
  members?: string[];

  // 统计信息
  onchainLogs?: number;
  proposalCount?: number;
  questCount?: number;

  // 金库
  treasuryAddress?: string;

  // 治理质押
  stakingAmount?: string;
  stakerCount?: number;

  // 时间
  createdAt?: string;
};

/**
 * Token 列表查询参数
 */
export type TokenListParams = {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: 'age' | 'liquidity' | 'marketCap' | 'holders' | 'volume24h';
  sortOrder?: 'asc' | 'desc';
};

/**
 * Token 详情查询参数
 */
export type TokenDetailParams = {
  chainId: number;
  tokenAddr: string;
};

/**
 * K 线数据点
 */
export type KlineDataPoint = {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

/**
 * K 线历史查询参数
 */
export type KlineHistoryParams = {
  chainId: number;
  tokenAddress: string;
  from: number;
  to: number;
  period: 1 | 5 | 15 | 60 | 240 | 1440;
};

/**
 * DOU 配置
 */
export type DouConfig = {
  enabled: boolean;
  apiBaseUrl: string;
  chainId: number;
  walletPrivateKey?: string;
  monitorIntervalMs: number;
};

/**
 * API 响应包装
 */
export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
};

/**
 * 分页响应
 */
export type PaginatedResponse<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
};
