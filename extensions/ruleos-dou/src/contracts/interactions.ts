import { parseEther, formatEther, keccak256, toUtf8Bytes } from 'ethers';
import type { WalletProvider } from '../wallet/provider.js';
import {
  ERC20_ABI,
  BONDING_CURVE_EXCHANGE_ABI,
  DOU_GOVERNANCE_ABI,
  DOU_QUEST_ABI,
  CONTRACT_ADDRESSES,
  type DOUContracts,
} from './abis.js';

/**
 * Token 交互类
 */
export class TokenInteractions {
  constructor(private walletProvider: WalletProvider) {}

  /**
   * 获取 Token 余额
   */
  async getTokenBalance(tokenAddress: string, account?: string): Promise<bigint> {
    const addr = account || this.walletProvider.getAddress();
    return this.walletProvider.callContract(tokenAddress, ERC20_ABI, 'balanceOf', [
      addr,
    ]);
  }

  /**
   * 授权 Token
   */
  async approveToken(
    tokenAddress: string,
    spender: string,
    amount: string,
  ): Promise<any> {
    // 💰 授权 ${amount} Token 给 ${spender}

    const tx = await this.walletProvider.writeContract(
      tokenAddress,
      ERC20_ABI,
      'approve',
      [spender, parseEther(amount)],
    );

    return this.walletProvider.waitForTransaction(tx.hash);
  }

  /**
   * 转账 Token
   */
  async transferToken(
    tokenAddress: string,
    to: string,
    amount: string,
  ): Promise<any> {
    // 💸 转账 ${amount} Token 到 ${to}

    const tx = await this.walletProvider.writeContract(
      tokenAddress,
      ERC20_ABI,
      'transfer',
      [to, parseEther(amount)],
    );

    return this.walletProvider.waitForTransaction(tx.hash);
  }

  /**
   * 查询 Token 信息
   */
  async getTokenInfo(tokenAddress: string): Promise<{
    name: string;
    symbol: string;
    decimals: number;
    totalSupply: bigint;
  }> {
    const [name, symbol, decimals, totalSupply] = await Promise.all([
      this.walletProvider.callContract(tokenAddress, ERC20_ABI, 'name', []),
      this.walletProvider.callContract(tokenAddress, ERC20_ABI, 'symbol', []),
      this.walletProvider.callContract(tokenAddress, ERC20_ABI, 'decimals', []),
      this.walletProvider.callContract(tokenAddress, ERC20_ABI, 'totalSupply', []),
    ]);

    return { name, symbol, decimals, totalSupply };
  }
}

/**
 * Token 交易类 (Bonding Curve Exchange)
 */
export class TokenTrading {
  constructor(private walletProvider: WalletProvider) {}

  /**
   * 买入 Token
   */
  async buyToken(
    tokenAddress: string,
    amountOut: string,
    maxAmountIn: string,
  ): Promise<any> {
    // 🛒 买入 ${amountOut} Token
    //    最大支付: ${maxAmountIn} ETH

    const exchangeAddress = CONTRACT_ADDRESSES.EXCHANGE;

    const tx = await this.walletProvider.writeContract(
      exchangeAddress,
      BONDING_CURVE_EXCHANGE_ABI,
      'buy',
      [parseEther(amountOut), parseEther(maxAmountIn)],
      parseEther(maxAmountIn), // 发送 ETH
    );

    return this.walletProvider.waitForTransaction(tx.hash);
  }

  /**
   * 卖出 Token
   */
  async sellToken(
    tokenAddress: string,
    amountIn: string,
    minAmountOut: string,
  ): Promise<any> {
    // 💰 卖出 ${amountIn} Token
    //    最小获得: ${minAmountOut} ETH

    const exchangeAddress = CONTRACT_ADDRESSES.EXCHANGE;

    // 需要先授权 Token
    const tokenInteractions = new TokenInteractions(this.walletProvider);
    await tokenInteractions.approveToken(tokenAddress, exchangeAddress, amountIn);

    const tx = await this.walletProvider.writeContract(
      exchangeAddress,
      BONDING_CURVE_EXCHANGE_ABI,
      'sell',
      [parseEther(amountIn), parseEther(minAmountOut)],
    );

    return this.walletProvider.waitForTransaction(tx.hash);
  }

  /**
   * 获取买入价格
   */
  async getBuyPrice(exchangeAddress: string, amount: string): Promise<bigint> {
    return this.walletProvider.callContract(
      exchangeAddress,
      BONDING_CURVE_EXCHANGE_ABI,
      'getBuyPrice',
      [parseEther(amount)],
    );
  }

  /**
   * 获取卖出价格
   */
  async getSellPrice(exchangeAddress: string, amount: string): Promise<bigint> {
    return this.walletProvider.callContract(
      exchangeAddress,
      BONDING_CURVE_EXCHANGE_ABI,
      'getSellPrice',
      [parseEther(amount)],
    );
  }

  /**
   * 获取当前价格
   */
  async getCurrentPrice(exchangeAddress: string): Promise<bigint> {
    return this.walletProvider.callContract(
      exchangeAddress,
      BONDING_CURVE_EXCHANGE_ABI,
      'getCurrentPrice',
      [],
    );
  }
}

/**
 * 话题/任务管理类
 *
 * 注意: 每个 DOU 有独立的 Quest 合约实例
 */
export class QuestManagement {
  constructor(
    private walletProvider: WalletProvider,
    private douContracts: DOUContracts,
  ) {}

  /**
   * 创建悬赏主题 (Prize Mode)
   *
   * @param theme 主题 ID/名称
   * @param token 奖励 Token 地址
   * @param amount 奖励总额
   * @param beginTime 开始时间 (Unix 时间戳)
   * @param duration 持续时间 (秒)
   * @param allRewards 所有参与者是否都获得奖励
   * @param whiteList 白名单地址列表
   * @param rewardFactor 奖励系数
   */
  async createPrizeTheme(params: {
    theme: string;
    token: string;
    amount: string;
    beginTime?: number;
    duration?: number;
    allRewards?: boolean;
    whiteList?: string[];
    rewardFactor?: number;
  }): Promise<any> {
    // 📝 创建悬赏主题: ${params.theme}

    const beginTime = params.beginTime || Math.floor(Date.now() / 1000);
    const duration = params.duration || 7 * 24 * 3600; // 默认 7 天
    const allRewards = params.allRewards ?? true;
    const whiteList = params.whiteList || [];
    const rewardFactor = params.rewardFactor || 100;

    const tx = await this.walletProvider.writeContract(
      this.douContracts.quest,
      DOU_QUEST_ABI,
      'depositPrize',
      [
        params.theme,
        params.token,
        beginTime,
        parseEther(params.amount),
        duration,
        allRewards,
        whiteList,
        rewardFactor,
      ],
    );

    return this.walletProvider.waitForTransaction(tx.hash);
  }

  /**
   * 创建 TopN 主题 (排行榜模式)
   *
   * @param theme 主题 ID/名称
   * @param token 奖励 Token 地址
   * @param amount 奖励总额
   * @param topK 前 K 名获得奖励
   * @param beginTime 开始时间
   * @param duration 持续时间 (秒)
   * @param rewardType 奖励类型 (0: 平均, 1: 加权)
   */
  async createTopNTheme(params: {
    theme: string;
    token: string;
    amount: string;
    topK: number;
    beginTime?: number;
    duration?: number;
    whiteList?: string[];
    rewardType?: number;
    rewardFactor?: number;
  }): Promise<any> {
    // 🏆 创建 Top${params.topK} 主题: ${params.theme}

    const beginTime = params.beginTime || Math.floor(Date.now() / 1000);
    const duration = params.duration || 7 * 24 * 3600;
    const whiteList = params.whiteList || [];
    const rewardType = params.rewardType ?? 0; // 0: AVERAGE, 1: WEIGHTED
    const rewardFactor = params.rewardFactor || 100;

    const tx = await this.walletProvider.writeContract(
      this.douContracts.quest,
      DOU_QUEST_ABI,
      'depositTopN',
      [
        params.theme,
        params.token,
        beginTime,
        parseEther(params.amount),
        duration,
        params.topK,
        whiteList,
        rewardType,
        rewardFactor,
      ],
    );

    return this.walletProvider.waitForTransaction(tx.hash);
  }

  /**
   * 提交想法/参与主题
   *
   * @param theme 主题 ID
   * @param idea 想法内容 (会被哈希)
   */
  async submitIdea(theme: string, idea: string): Promise<any> {
    // 💡 提交想法到主题: ${theme}

    const tx = await this.walletProvider.writeContract(
      this.douContracts.quest,
      DOU_QUEST_ABI,
      'submitIdea',
      [theme, idea],
    );

    return this.walletProvider.waitForTransaction(tx.hash);
  }

  /**
   * 领取奖励
   */
  async claimReward(theme: string, account?: string): Promise<any> {
    const addr = account || this.walletProvider.getAddress();
    // 🎁 领取主题 ${theme} 的奖励

    const tx = await this.walletProvider.writeContract(
      this.douContracts.quest,
      DOU_QUEST_ABI,
      'claim',
      [theme, addr],
    );

    return this.walletProvider.waitForTransaction(tx.hash);
  }

  /**
   * 查询主题信息
   */
  async getThemeInfo(theme: string): Promise<any> {
    return this.walletProvider.callContract(
      this.douContracts.quest,
      DOU_QUEST_ABI,
      'getThemeInfo',
      [theme],
    );
  }
}

/**
 * 治理投票类
 *
 * 注意: 每个 DOU 有独立的 Governance 合约实例
 */
export class Governance {
  constructor(
    private walletProvider: WalletProvider,
    private douContracts: DOUContracts,
  ) {}

  /**
   * 创建提案
   *
   * 基于 OpenZeppelin Governor 标准
   *
   * @param targets 目标合约地址列表
   * @param values ETH 数量列表
   * @param calldatas 调用数据列表
   * @param description 提案描述
   */
  async createProposal(params: {
    targets: string[];
    values: string[];
    calldatas: string[];
    description: string;
  }): Promise<any> {
    // 📋 创建提案: ${params.description}

    // 计算 description hash
    const descriptionHash = keccak256(toUtf8Bytes(params.description));

    const values = params.values.map((v) => parseEther(v));

    const tx = await this.walletProvider.writeContract(
      this.douContracts.governance,
      DOU_GOVERNANCE_ABI,
      'propose',
      [params.targets, values, params.calldatas, descriptionHash],
    );

    return this.walletProvider.waitForTransaction(tx.hash);
  }

  /**
   * 创建简单提案 (无需执行链上操作)
   *
   * @param description 提案描述
   */
  async createSimpleProposal(description: string): Promise<any> {
    return this.createProposal({
      targets: [],
      values: [],
      calldatas: [],
      description,
    });
  }

  /**
   * 投票
   *
   * @param proposalId 提案 ID
   * @param support 0: 反对, 1: 赞成, 2: 弃权
   * @param reason 投票理由 (可选)
   * @param params 额外参数 (可选)
   */
  async vote(
    proposalId: number,
    support: 0 | 1 | 2,
    reason?: string,
    params?: string,
  ): Promise<any> {
    const supportText = ['反对', '赞成', '弃权'][support];
    // 🗳️  对提案 #${proposalId} 投票: ${supportText}

    if (reason) {
      //    理由: ${reason}
    }

    const method = 'castVoteWithReasonAndParams';
    const args = [proposalId, support, reason || '', params || '0x'];

    const tx = await this.walletProvider.writeContract(
      this.douContracts.governance,
      DOU_GOVERNANCE_ABI,
      method,
      args,
    );

    return this.walletProvider.waitForTransaction(tx.hash);
  }

  /**
   * 执行提案
   */
  async executeProposal(
    targets: string[],
    values: string[],
    calldatas: string[],
    descriptionHash: string,
  ): Promise<any> {
    // ⚡ 执行提案

    const valuesWei = values.map((v) => parseEther(v));

    const tx = await this.walletProvider.writeContract(
      this.douContracts.governance,
      DOU_GOVERNANCE_ABI,
      'execute',
      [targets, valuesWei, calldatas, descriptionHash],
    );

    return this.walletProvider.waitForTransaction(tx.hash);
  }

  /**
   * 查询提案投票结果
   */
  async getProposalVotes(
    proposalId: number,
  ): Promise<{ forVotes: bigint; againstVotes: bigint; abstainVotes: bigint }> {
    const result = await this.walletProvider.callContract(
      this.douContracts.governance,
      DOU_GOVERNANCE_ABI,
      'proposalVotes',
      [proposalId],
    );

    return {
      againstVotes: result[0],
      forVotes: result[1],
      abstainVotes: result[2],
    };
  }

  /**
   * 检查是否已投票
   */
  async hasVoted(proposalId: number, account?: string): Promise<bigint> {
    const addr = account || this.walletProvider.getAddress();

    return this.walletProvider.callContract(
      this.douContracts.governance,
      DOU_GOVERNANCE_ABI,
      'hasVoted',
      [proposalId, addr],
    );
  }

  /**
   * 领取治理奖励
   */
  async claimGovernanceReward(proposalId: number, account?: string): Promise<any> {
    const addr = account || this.walletProvider.getAddress();
    // 🎁 领取提案 #${proposalId} 的治理奖励

    const tx = await this.walletProvider.writeContract(
      this.douContracts.governance,
      DOU_GOVERNANCE_ABI,
      'claim',
      [proposalId, addr],
    );

    return this.walletProvider.waitForTransaction(tx.hash);
  }
}
