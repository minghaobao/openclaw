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
  rpcUrl?: string;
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

/**
 * 发射前预检请求参数 (POST /api/v1/organization/token/launch/pre)
 */
export type LaunchPreParams = {
  tokenName: string;
  tokenSymbol: string;
  chainId: number;
  walletAddress: string;
  message?: string;
  signature: string;
};

/**
 * 发射前预检响应：返回接收地址，向该地址转 10 ETH 后后台会发射 DOU
 */
export type LaunchPreResult = {
  receiveAddress: string;
  [key: string]: unknown;
};

/**
 * 发射请求参数 (POST /api/v1/organization/token/launch)，在向 receiveAddress 转账后调用
 */
export type LaunchPostParams = {
  receiveAddress: string;
  payHash: string;
  chainId: number;
  ticker: string;
  douNetEnabled?: boolean;
  douNetId?: number;
  swapInTokenType?: string;
  competitionId?: number;
  postId?: number;
};

/**
 * 组织列表项（用于轮询创建状态）
 */
export type OrganizationListItem = {
  id: number;
  name: string;
  code: string;
  tokenLaunchInfo?: {
    status: string;
    token?: string;
    governor?: string;
  };
  [key: string]: unknown;
};
