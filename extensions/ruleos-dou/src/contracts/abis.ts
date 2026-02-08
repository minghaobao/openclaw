/**
 * 智能合约 ABI 定义
 *
 * RuleOS DOU 架构说明:
 * - 每个 DOU 组织有独立的合约实例
 * - 主要合约: Gov(治理), Quest(任务), Committee(委员会), Vote(投票)
 * - 通过 DOU Token 合约或 API 获取具体的合约地址
 */

import GovABI from './Dou合约abi/Gov.json';
import QuestABI from './Dou合约abi/Quest.json';
import CommitteeABI from './Dou合约abi/Committee.json';
import VoteABI from './Dou合约abi/Vote.json';
import VaultABI from './Dou合约abi/Vault.json';
import PoolTokenABI from './Dou合约abi/PoolToken.json';
import ERC20FixedAutoVoteABI from './Dou合约abi/ERC20FixedAutoVote.json';
import FairLaunchV2ABI from './Dou合约abi/FairLaunchV2.json';
import UniswapV2PairABI from './Dou合约abi/UniswapV2Pair.json';

/**
 * ERC20 标准 Token ABI (简化版)
 */
export const ERC20_ABI = [
  // 只读函数
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address owner) view returns (uint256)',
  'function allowance(address owner, address spender) view returns (uint256)',

  // 状态变更函数
  'function transfer(address to, uint256 amount) returns (bool)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function transferFrom(address from, address to, uint256 amount) returns (bool)',

  // 事件
  'event Transfer(address indexed from, address indexed to, uint256 value)',
  'event Approval(address indexed owner, address indexed spender, uint256 value)',
];

/**
 * Bonding Curve Exchange ABI
 */
export const BONDING_CURVE_EXCHANGE_ABI = [
  // 买入 Token
  'function buy(uint256 amountOut, uint256 maxAmountIn) payable returns (uint256)',
  'function buyWithToken(address tokenIn, uint256 amountOut, uint256 maxAmountIn) returns (uint256)',

  // 卖出 Token
  'function sell(uint256 amountIn, uint256 minAmountOut) returns (uint256)',
  'function sellForToken(address tokenOut, uint256 amountIn, uint256 minAmountOut) returns (uint256)',

  // 价格查询
  'function getBuyPrice(uint256 amount) view returns (uint256)',
  'function getSellPrice(uint256 amount) view returns (uint256)',
  'function getCurrentPrice() view returns (uint256)',

  // 流动性信息
  'function getReserves() view returns (uint256 reserve0, uint256 reserve1)',

  // 事件
  'event Buy(address indexed buyer, uint256 amountIn, uint256 amountOut)',
  'event Sell(address indexed seller, uint256 amountIn, uint256 amountOut)',
];

/**
 * MultiCall ABI (批量调用)
 */
export const MULTICALL_ABI = [
  'function aggregate(tuple(address target, bytes callData)[] calls) returns (uint256 blockNumber, bytes[] returnData)',
  'function tryAggregate(bool requireSuccess, tuple(address target, bytes callData)[] calls) returns (tuple(bool success, bytes returnData)[] returnData)',
];

/**
 * 完整的 DOU 合约 ABI (从实际合约导入)
 */
export {
  GovABI as DOU_GOVERNANCE_ABI,
  QuestABI as DOU_QUEST_ABI,
  CommitteeABI as DOU_COMMITTEE_ABI,
  VoteABI as DOU_VOTE_ABI,
  VaultABI as DOU_VAULT_ABI,
  PoolTokenABI as DOU_POOL_TOKEN_ABI,
  ERC20FixedAutoVoteABI as DOU_TOKEN_ABI,
  FairLaunchV2ABI as FAIR_LAUNCH_ABI,
  UniswapV2PairABI as UNISWAP_V2_PAIR_ABI,
};

/**
 * 合约地址配置
 *
 * 已确认的地址(从页面分析和 API 响应中获取):
 * - PLATFORM: Token 数据中的 platAddress
 * - EXCHANGE: Token 数据中的 exchangeAddress (Bonding Curve 交易所)
 * - MULTICALL: 从 CVerseCoreConfig 配置中获取 (Chain ID 801)
 *
 * DOU 组织合约地址 (每个组织独立):
 * - 通过 API 获取: POST /api/v1/organization/detail {"code": "DOU_CODE"}
 * - 或通过 DOU Token 合约的 getter 函数查询
 */
export const CONTRACT_ADDRESSES = {
  // ===== 全局合约地址 =====

  /** Platform 合约地址 (从 Token 数据 platAddress 获取) */
  PLATFORM: '0x9b86c44E05a10ed9ac8335b13b8353cB9e1141B5',

  /** Bonding Curve Exchange 合约地址 (从 Token 数据 exchangeAddress 获取) */
  EXCHANGE: '0xcC517b3AD031C4437e28A9a9BD1789F5697a1fbc',

  /** MultiCall 合约地址 (从 CVerseCoreConfig.multiCallAddressConfig[801] 获取) */
  MULTICALL: '0xb1739e98feeade4bf777b50d39c034666fd1ffbb',

  // ===== 其他地址 =====

  /** WETH 地址 (Wrapped ETH) - RuleOS Testnet 使用原生 ETH */
  WETH: '0x0000000000000000000000000000000000000000',
};

/**
 * DOU 组织合约地址结构
 *
 * 每个 DOU 组织有独立的合约实例
 */
export type DOUContracts = {
  /** 治理合约地址 */
  governance: string;
  /** 任务/Quest 合约地址 */
  quest: string;
  /** 委员会合约地址 */
  committee: string;
  /** 投票合约地址 */
  vote: string;
  /** 金库合约地址 */
  vault?: string;
  /** Token 池合约地址 */
  tokenPool?: string;
  /** DOU Token 地址 */
  token: string;
};

/**
 * 获取合约 ABI
 */
export function getContractABI(contractName: string): any[] {
  const abis: Record<string, any[]> = {
    ERC20: ERC20_ABI,
    EXCHANGE: BONDING_CURVE_EXCHANGE_ABI,
    MULTICALL: MULTICALL_ABI,
    GOV: GovABI,
    GOVERNANCE: GovABI,
    QUEST: QuestABI,
    COMMITTEE: CommitteeABI,
    VOTE: VoteABI,
    VAULT: VaultABI,
    POOL_TOKEN: PoolTokenABI,
    DOU_TOKEN: ERC20FixedAutoVoteABI,
    FAIR_LAUNCH: FairLaunchV2ABI,
    UNISWAP_PAIR: UniswapV2PairABI,
  };

  return abis[contractName.toUpperCase()] || [];
}
