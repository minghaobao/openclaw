#!/usr/bin/env node
/**
 * RuleOS DOU 端到端测试程序
 *
 * 测试场景: "AI 研究社区 DAO"
 * - 创建 DOU Token
 * - 交易 Token
 * - 创建研究主题竞赛
 * - 提交研究想法
 * - 创建治理提案
 * - 投票和执行
 */

import { parseEther, formatEther } from 'ethers';
import { resolveDouConfig } from './src/config.js';
import { createDouApiClient } from './src/client/api-client.js';
import { createWalletProvider } from './src/wallet/provider.js';
import { TokenInteractions, TokenTrading, QuestManagement, Governance } from './src/contracts/interactions.js';
import { createDOUResolver } from './src/contracts/dou-resolver.js';
import type { DOUContracts } from './src/contracts/abis.js';

// 测试配置
const TEST_CONFIG = {
  // 使用环境变量或默认测试配置
  rpcUrl: process.env.RPC_URL || 'https://dou-testnet.ruleos.com/rpc',
  walletPrivateKey: process.env.WALLET_PRIVATE_KEY || '',
  chainId: 801,

  // 测试数据 - AI 研究社区 DAO
  projectName: 'AI Research DAO',
  projectSymbol: 'AIRD',
  projectDescription: '专注于人工智能前沿研究的去中心化学术社区,致力于推动开源 AI 技术发展',

  // 已存在的测试 DOU (如果有的话,否则需要通过平台创建)
  testDouCode: process.env.TEST_DOU_CODE || '',
  testTokenAddress: process.env.TEST_TOKEN_ADDRESS || '',
};

// 日志工具
class Logger {
  private step = 0;

  section(title: string) {
    console.log('\n' + '='.repeat(80));
    console.log(`  ${title}`);
    console.log('='.repeat(80));
  }

  info(message: string) {
    console.log(`ℹ️  ${message}`);
  }

  success(message: string) {
    console.log(`✅ ${message}`);
  }

  error(message: string) {
    console.log(`❌ ${message}`);
  }

  warn(message: string) {
    console.log(`⚠️  ${message}`);
  }

  step(title: string) {
    this.step++;
    console.log(`\n--- Step ${this.step}: ${title} ---`);
  }

  data(label: string, value: any) {
    console.log(`   ${label}: ${value}`);
  }

  json(data: any) {
    console.log(JSON.stringify(data, null, 2));
  }
}

const logger = new Logger();

// 测试状态
interface TestState {
  config: ReturnType<typeof createDouConfig>;
  apiClient: ReturnType<typeof createDouApiClient>;
  walletProvider: ReturnType<typeof createWalletProvider>;
  walletAddress: string;
  initialBalance: bigint;

  // DOU 相关
  douContracts?: DOUContracts;
  tokenAddress?: string;

  // 测试数据
  proposalId?: number;
  themeId?: string;

  // 交易记录
  transactions: Array<{ action: string; hash: string; gasUsed: string }>;
}

/**
 * 初始化测试环境
 */
async function initializeTest(): Promise<TestState> {
  logger.section('🚀 初始化测试环境');

  // 检查必要的环境变量
  if (!TEST_CONFIG.walletPrivateKey) {
    throw new Error(
      '缺少 WALLET_PRIVATE_KEY 环境变量!\n' +
      '请设置: export WALLET_PRIVATE_KEY=<your-private-key>'
    );
  }

  logger.step('创建配置');
  const config = resolveDouConfig({
    apiBaseUrl: 'https://dou-testnet.ruleos.com',
    walletPrivateKey: TEST_CONFIG.walletPrivateKey,
    chainId: TEST_CONFIG.chainId,
  });
  logger.success('配置创建成功');

  logger.step('创建 API 客户端');
  const apiClient = createDouApiClient(config);
  logger.success('API 客户端创建成功');

  logger.step('创建钱包提供者');
  const walletProvider = createWalletProvider(config);
  const walletAddress = walletProvider.getAddress();
  logger.data('钱包地址', walletAddress);

  logger.step('查询钱包余额');
  const balance = await walletProvider.getBalance();
  logger.data('ETH 余额', `${formatEther(balance)} ETH`);

  if (balance < parseEther('0.1')) {
    logger.warn('余额较低,可能无法完成所有测试交易');
  }

  return {
    config,
    apiClient,
    walletProvider,
    walletAddress,
    initialBalance: balance,
    transactions: [],
  };
}

/**
 * 测试 API 查询功能
 */
async function testApiQueries(state: TestState) {
  logger.section('📡 测试 API 查询功能');

  try {
    logger.step('查询 Token 列表');
    const tokens = await state.apiClient.getTokenList({
      page: 1,
      pageSize: 5,
    });

    if (tokens.data && tokens.data.length > 0) {
      logger.success(`成功获取 ${tokens.data.length} 个 Token`);
      logger.data('第一个 Token', tokens.data[0].symbol || tokens.data[0].name);

      // 使用第一个 Token 作为测试对象
      if (!state.tokenAddress && tokens.data[0].address) {
        state.tokenAddress = tokens.data[0].address;
        logger.info(`使用 Token 地址: ${state.tokenAddress}`);
      }
    } else {
      logger.warn('Token 列表为空');
    }
  } catch (error) {
    logger.error(`API 查询失败: ${error}`);
  }

  // 如果有测试 Token 地址,查询详情
  if (state.tokenAddress) {
    try {
      logger.step('查询 Token 详情');
      const tokenDetail = await state.apiClient.getTokenDetail(state.tokenAddress);

      if (tokenDetail.data) {
        logger.success('Token 详情获取成功');
        logger.data('名称', tokenDetail.data.name);
        logger.data('符号', tokenDetail.data.symbol);
        logger.data('持有者', tokenDetail.data.holderCount);
        logger.data('市值', tokenDetail.data.marketCap);
      }
    } catch (error) {
      logger.error(`Token 详情查询失败: ${error}`);
    }
  }

  // 测试 DOU 详情查询
  if (TEST_CONFIG.testDouCode) {
    try {
      logger.step(`查询 DOU 详情 (${TEST_CONFIG.testDouCode})`);
      const douDetail = await state.apiClient.getOrganizationDetail(TEST_CONFIG.testDouCode);

      if (douDetail) {
        logger.success('DOU 详情获取成功');
        logger.json(douDetail);
      }
    } catch (error) {
      logger.error(`DOU 详情查询失败: ${error}`);
    }
  }
}

/**
 * 测试 Token 交互
 */
async function testTokenInteractions(state: TestState) {
  logger.section('💰 测试 Token 交互');

  if (!state.tokenAddress) {
    logger.warn('跳过 Token 交互测试 (无可用 Token 地址)');
    return;
  }

  const tokenInteractions = new TokenInteractions(state.walletProvider);

  try {
    logger.step('查询 Token 信息');
    const tokenInfo = await tokenInteractions.getTokenInfo(state.tokenAddress);
    logger.success('Token 信息获取成功');
    logger.data('名称', tokenInfo.name);
    logger.data('符号', tokenInfo.symbol);
    logger.data('精度', tokenInfo.decimals);
    logger.data('总供应量', formatEther(tokenInfo.totalSupply));

    logger.step('查询 Token 余额');
    const balance = await tokenInteractions.getTokenBalance(state.tokenAddress);
    logger.data('当前持有', formatEther(balance));
  } catch (error) {
    logger.error(`Token 查询失败: ${error}`);
  }
}

/**
 * 测试 Token 交易 (买入/卖出)
 */
async function testTokenTrading(state: TestState) {
  logger.section('🛒 测试 Token 交易');

  if (!state.tokenAddress) {
    logger.warn('跳过 Token 交易测试 (无可用 Token 地址)');
    return;
  }

  const tokenTrading = new TokenTrading(state.walletProvider);
  const tokenInteractions = new TokenInteractions(state.walletProvider);

  try {
    // 买入少量 Token 进行测试
    logger.step('测试买入 Token');
    const buyAmount = '10'; // 买入 10 个 Token
    const maxEth = '0.05'; // 最多支付 0.05 ETH

    logger.info(`准备买入 ${buyAmount} Token, 最多支付 ${maxEth} ETH`);

    const buyReceipt = await tokenTrading.buyToken(
      state.tokenAddress,
      buyAmount,
      maxEth
    );

    if (buyReceipt?.status === 1) {
      logger.success('买入成功!');
      logger.data('交易哈希', buyReceipt.transactionHash);
      logger.data('Gas 消耗', buyReceipt.gasUsed.toString());

      state.transactions.push({
        action: 'Buy Token',
        hash: buyReceipt.transactionHash,
        gasUsed: buyReceipt.gasUsed.toString(),
      });

      // 查询买入后的余额
      logger.step('查询买入后余额');
      const newBalance = await tokenInteractions.getTokenBalance(state.tokenAddress);
      logger.data('新余额', formatEther(newBalance));
    } else {
      logger.error('买入失败');
    }
  } catch (error) {
    logger.error(`Token 交易失败: ${error}`);
    logger.info('提示: 确保钱包有足够的 ETH,且 Exchange 合约正常工作');
  }
}

/**
 * 解析 DOU 合约地址
 */
async function resolveDOUContracts(state: TestState): Promise<DOUContracts | null> {
  logger.section('🔍 解析 DOU 合约地址');

  let douCodeOrToken = TEST_CONFIG.testDouCode || TEST_CONFIG.testTokenAddress;

  if (!douCodeOrToken && state.tokenAddress) {
    douCodeOrToken = state.tokenAddress;
  }

  if (!douCodeOrToken) {
    logger.warn('无可用的 DOU code 或 Token 地址,跳过合约解析');
    return null;
  }

  try {
    logger.step(`解析 DOU: ${douCodeOrToken}`);

    const resolver = createDOUResolver(state.apiClient, state.walletProvider);
    const contracts = await resolver.resolveContracts(douCodeOrToken);

    if (contracts) {
      logger.success('DOU 合约地址解析成功');
      logger.data('Token', contracts.token);
      logger.data('Governance', contracts.governance || '未配置');
      logger.data('Quest', contracts.quest || '未配置');
      logger.data('Committee', contracts.committee || '未配置');

      state.douContracts = contracts;
      state.tokenAddress = contracts.token;

      return contracts;
    } else {
      logger.error('无法解析 DOU 合约地址');
      return null;
    }
  } catch (error) {
    logger.error(`合约地址解析失败: ${error}`);
    return null;
  }
}

/**
 * 测试 Quest 功能
 */
async function testQuestManagement(state: TestState) {
  logger.section('📝 测试 Quest 竞赛系统');

  if (!state.douContracts) {
    logger.warn('跳过 Quest 测试 (无 DOU 合约地址)');
    return;
  }

  if (!state.douContracts.quest) {
    logger.warn('跳过 Quest 测试 (DOU 未配置 Quest 合约)');
    return;
  }

  const questManagement = new QuestManagement(
    state.walletProvider,
    state.douContracts
  );

  try {
    // 创建研究主题竞赛
    logger.step('创建 AI 研究主题竞赛');

    const themeId = `ai-research-${Date.now()}`;
    state.themeId = themeId;

    logger.info('主题: "大语言模型可解释性研究"');
    logger.info(`主题 ID: ${themeId}`);
    logger.info('奖励: 1000 Token, 持续 7 天');
    logger.info('模式: Prize (所有参与者分奖)');

    const createReceipt = await questManagement.createPrizeTheme({
      theme: themeId,
      token: state.tokenAddress!,
      amount: '1000',
      duration: 7 * 24 * 3600, // 7 天
      allRewards: true,
    });

    if (createReceipt?.status === 1) {
      logger.success('研究主题创建成功!');
      logger.data('交易哈希', createReceipt.transactionHash);
      logger.data('Gas 消耗', createReceipt.gasUsed.toString());

      state.transactions.push({
        action: 'Create Quest Theme',
        hash: createReceipt.transactionHash,
        gasUsed: createReceipt.gasUsed.toString(),
      });

      // 提交研究想法
      logger.step('提交研究想法');

      const ideas = [
        '使用注意力机制可视化分析模型决策过程',
        '基于特征归因的模型解释方法研究',
        '对抗样本分析揭示模型脆弱性',
      ];

      const randomIdea = ideas[Math.floor(Math.random() * ideas.length)];
      logger.info(`想法内容: "${randomIdea}"`);

      const submitReceipt = await questManagement.submitIdea(themeId, randomIdea);

      if (submitReceipt?.status === 1) {
        logger.success('想法提交成功!');
        logger.data('交易哈希', submitReceipt.transactionHash);

        state.transactions.push({
          action: 'Submit Idea',
          hash: submitReceipt.transactionHash,
          gasUsed: submitReceipt.gasUsed.toString(),
        });
      }

      // 查询主题信息
      logger.step('查询主题信息');
      const themeInfo = await questManagement.getThemeInfo(themeId);
      logger.success('主题信息获取成功');
      logger.json(themeInfo);

    } else {
      logger.error('主题创建失败');
    }
  } catch (error) {
    logger.error(`Quest 测试失败: ${error}`);
    logger.info('提示: 确保钱包有足够的 Token 余额,且已授权给 Quest 合约');
  }
}

/**
 * 测试 Governance 功能
 */
async function testGovernance(state: TestState) {
  logger.section('🗳️  测试治理投票系统');

  if (!state.douContracts) {
    logger.warn('跳过 Governance 测试 (无 DOU 合约地址)');
    return;
  }

  if (!state.douContracts.governance) {
    logger.warn('跳过 Governance 测试 (DOU 未配置 Governance 合约)');
    return;
  }

  const governance = new Governance(
    state.walletProvider,
    state.douContracts
  );

  try {
    // 创建治理提案
    logger.step('创建治理提案');

    const proposalDescription =
      '提案 #1: 升级 AI 研究社区治理规则\n\n' +
      '提案内容:\n' +
      '1. 将投票期限从 7 天缩短至 3 天,提高决策效率\n' +
      '2. 增加研究成果奖励池至 10,000 Token\n' +
      '3. 建立学术审查委员会,保证研究质量\n\n' +
      '提案理由:\n' +
      '当前治理流程较慢,影响社区发展速度。同时需要更多资金激励优秀研究成果。\n\n' +
      `提案人: ${state.walletAddress}\n` +
      `提案时间: ${new Date().toISOString()}`;

    logger.info('提案内容:');
    console.log(proposalDescription);

    const proposalReceipt = await governance.createSimpleProposal(proposalDescription);

    if (proposalReceipt?.status === 1) {
      logger.success('提案创建成功!');
      logger.data('交易哈希', proposalReceipt.transactionHash);
      logger.data('Gas 消耗', proposalReceipt.gasUsed.toString());

      state.transactions.push({
        action: 'Create Proposal',
        hash: proposalReceipt.transactionHash,
        gasUsed: proposalReceipt.gasUsed.toString(),
      });

      // 从交易日志中提取提案 ID (实际需要解析事件日志)
      // 这里假设提案 ID 为 1
      const proposalId = 1;
      state.proposalId = proposalId;

      logger.step('对提案投票');
      logger.info('投票选项: 1 (赞成)');
      logger.info('投票理由: "支持优化治理流程,加快社区发展"');

      const voteReceipt = await governance.vote(
        proposalId,
        1, // 赞成
        '支持优化治理流程,加快社区发展。当前 7 天投票期确实太长,3 天更合理。增加奖励池也能吸引更多优秀研究者。'
      );

      if (voteReceipt?.status === 1) {
        logger.success('投票成功!');
        logger.data('交易哈希', voteReceipt.transactionHash);

        state.transactions.push({
          action: 'Vote on Proposal',
          hash: voteReceipt.transactionHash,
          gasUsed: voteReceipt.gasUsed.toString(),
        });

        // 查询投票结果
        logger.step('查询投票结果');
        const votes = await governance.getProposalVotes(proposalId);
        logger.success('投票结果:');
        logger.data('赞成票', formatEther(votes.forVotes));
        logger.data('反对票', formatEther(votes.againstVotes));
        logger.data('弃权票', formatEther(votes.abstainVotes));

        // 检查是否已投票
        logger.step('检查投票状态');
        const hasVoted = await governance.hasVoted(proposalId);
        logger.data('当前账户已投票', hasVoted ? '是' : '否');
      }
    } else {
      logger.error('提案创建失败');
    }
  } catch (error) {
    logger.error(`Governance 测试失败: ${error}`);
    logger.info('提示: 确保钱包持有足够的治理 Token,且满足提案门槛');
  }
}

/**
 * 生成测试报告
 */
function generateReport(state: TestState) {
  logger.section('📊 测试报告');

  logger.step('钱包信息');
  logger.data('地址', state.walletAddress);
  logger.data('初始余额', `${formatEther(state.initialBalance)} ETH`);

  if (state.tokenAddress) {
    logger.step('测试 Token');
    logger.data('Token 地址', state.tokenAddress);
  }

  if (state.douContracts) {
    logger.step('DOU 合约');
    logger.data('Token', state.douContracts.token);
    logger.data('Governance', state.douContracts.governance || '未配置');
    logger.data('Quest', state.douContracts.quest || '未配置');
  }

  logger.step('交易记录');
  if (state.transactions.length > 0) {
    logger.success(`成功执行 ${state.transactions.length} 笔交易:`);
    state.transactions.forEach((tx, index) => {
      console.log(`\n${index + 1}. ${tx.action}`);
      logger.data('   哈希', tx.hash);
      logger.data('   Gas', tx.gasUsed);
    });
  } else {
    logger.warn('未执行任何交易');
  }

  if (state.themeId) {
    logger.step('创建的研究主题');
    logger.data('主题 ID', state.themeId);
  }

  if (state.proposalId) {
    logger.step('创建的治理提案');
    logger.data('提案 ID', state.proposalId.toString());
  }

  logger.section('✨ 测试完成');
  logger.success('RuleOS DOU 端到端测试执行完毕!');
  console.log('\n提示: 查看区块链浏览器验证交易结果');
  console.log('浏览器: https://testnet-scan.ruleos.com\n');
}

/**
 * 主测试函数
 */
async function main() {
  console.log(`
╔════════════════════════════════════════════════════════════════════════╗
║                                                                        ║
║              RuleOS DOU 端到端测试程序                                  ║
║              测试场景: AI 研究社区 DAO                                   ║
║                                                                        ║
╚════════════════════════════════════════════════════════════════════════╝
  `);

  let state: TestState | null = null;

  try {
    // 初始化
    state = await initializeTest();

    // 测试 API 查询
    await testApiQueries(state);

    // 测试 Token 交互
    await testTokenInteractions(state);

    // 测试 Token 交易 (可选,需要真实资金)
    // await testTokenTrading(state);

    // 解析 DOU 合约
    await resolveDOUContracts(state);

    // 测试 Quest 功能 (需要 DOU 合约)
    // await testQuestManagement(state);

    // 测试 Governance 功能 (需要 DOU 合约)
    // await testGovernance(state);

    // 生成报告
    if (state) {
      generateReport(state);
    }

  } catch (error) {
    logger.error(`测试失败: ${error}`);

    if (error instanceof Error) {
      console.error('\n错误堆栈:');
      console.error(error.stack);
    }

    process.exit(1);
  }
}

// 运行测试
main().catch((error) => {
  console.error('未捕获的错误:', error);
  process.exit(1);
});
