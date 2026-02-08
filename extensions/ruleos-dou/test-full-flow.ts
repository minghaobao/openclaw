#!/usr/bin/env node
/**
 * RuleOS DOU 完整流程测试
 *
 * 流程:
 * 1. 生成测试钱包
 * 2. 从水龙头获取 Gas
 * 3. 查询 Token 列表
 * 4. 买入 Token
 * 5. 创建 Quest 主题
 * 6. 提交想法
 * 7. 创建治理提案
 * 8. 投票
 * 9. 生成完整报告
 */

import { Wallet, JsonRpcProvider, formatEther, parseEther } from 'ethers';
import { writeFileSync, readFileSync, existsSync } from 'fs';
import { resolveDouConfig } from './src/config.js';
import { createDouApiClient } from './src/client/api-client.js';
import { createWalletProvider } from './src/wallet/provider.js';
import {
  TokenInteractions,
  TokenTrading,
  QuestManagement,
  Governance
} from './src/contracts/interactions.js';
import { createDOUResolver } from './src/contracts/dou-resolver.js';
import type { DOUContracts } from './src/contracts/abis.js';

// 配置
const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  chainId: 801,
  faucetUrl: 'https://dou-testnet.ruleos.com/faucet', // 假设的水龙头地址
  walletFile: '.test-wallet.json',
  minBalance: parseEther('0.1'), // 最小余额要求
};

// 日志工具
class Logger {
  private stepCount = 0;

  section(title: string) {
    console.log('\n' + '═'.repeat(80));
    console.log(`  ${title}`);
    console.log('═'.repeat(80));
  }

  step(title: string) {
    this.stepCount++;
    console.log(`\n▶ Step ${this.stepCount}: ${title}`);
  }

  info(message: string) {
    console.log(`  ℹ️  ${message}`);
  }

  success(message: string) {
    console.log(`  ✅ ${message}`);
  }

  error(message: string) {
    console.log(`  ❌ ${message}`);
  }

  warn(message: string) {
    console.log(`  ⚠️  ${message}`);
  }

  data(label: string, value: any) {
    console.log(`     ${label}: ${value}`);
  }

  wait(message: string) {
    console.log(`  ⏳ ${message}`);
  }
}

const logger = new Logger();

// 测试状态
interface TestWallet {
  address: string;
  privateKey: string;
  mnemonic?: string;
}

interface TestState {
  wallet: TestWallet;
  provider: JsonRpcProvider;
  balance: bigint;
  transactions: Array<{
    action: string;
    hash: string;
    gasUsed: string;
    timestamp: number;
  }>;
  douContracts?: DOUContracts;
  tokenAddress?: string;
  proposalId?: number;
  themeId?: string;
}

/**
 * 生成或加载测试钱包
 */
async function setupWallet(): Promise<TestWallet> {
  logger.section('🔑 钱包设置');

  // 检查是否已有保存的钱包
  if (existsSync(CONFIG.walletFile)) {
    logger.step('加载已有钱包');
    const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
    logger.success('钱包加载成功');
    logger.data('地址', walletData.address);
    return walletData;
  }

  logger.step('生成新钱包');

  // 生成随机钱包
  const wallet = Wallet.createRandom();

  const walletData: TestWallet = {
    address: wallet.address,
    privateKey: wallet.privateKey,
    mnemonic: wallet.mnemonic?.phrase,
  };

  // 保存钱包
  writeFileSync(CONFIG.walletFile, JSON.stringify(walletData, null, 2));
  logger.success('新钱包生成成功');
  logger.data('地址', walletData.address);
  logger.data('私钥', `${walletData.privateKey.substring(0, 10)}...`);

  if (walletData.mnemonic) {
    logger.warn('助记词 (请妥善保管):');
    console.log(`\n     ${walletData.mnemonic}\n`);
  }

  logger.info(`钱包已保存到: ${CONFIG.walletFile}`);

  return walletData;
}

/**
 * 从水龙头获取测试 ETH
 */
async function requestFaucet(address: string, provider: JsonRpcProvider): Promise<boolean> {
  logger.section('💧 水龙头领取');

  logger.step('检查当前余额');
  const balance = await provider.getBalance(address);
  logger.data('当前余额', `${formatEther(balance)} ETH`);

  if (balance >= CONFIG.minBalance) {
    logger.success('余额充足,跳过水龙头领取');
    return true;
  }

  logger.step('尝试多种水龙头 API');

  // 尝试的水龙头端点列表
  const faucetEndpoints = [
    {
      name: '主水龙头 API',
      url: 'https://dou-testnet.ruleos.com/api/faucet',
      body: { address }
    },
    {
      name: '备用水龙头 API v1',
      url: 'https://dou-testnet.ruleos.com/api/v1/faucet',
      body: { address, chainId: 801 }
    },
    {
      name: '备用水龙头 API v2',
      url: 'https://dou-testnet.ruleos.com/faucet/claim',
      body: { walletAddress: address }
    },
    {
      name: 'RuleOS 水龙头',
      url: 'https://faucet.ruleos.com/api/claim',
      body: { address, network: 'testnet' }
    },
  ];

  // 尝试每个端点
  for (const endpoint of faucetEndpoints) {
    try {
      logger.info(`尝试: ${endpoint.name}`);
      logger.data('URL', endpoint.url);

      const response = await fetch(endpoint.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'RuleOS-DOU-Test/1.0',
        },
        body: JSON.stringify(endpoint.body),
      });

      logger.data('状态', response.status);

      if (response.ok) {
        const data = await response.json().catch(() => ({}));
        logger.success(`${endpoint.name} 请求成功!`);
        logger.data('响应', JSON.stringify(data).substring(0, 100));
        logger.wait('等待交易确认 (约 15-30 秒)...');

        // 等待余额更新
        await new Promise(resolve => setTimeout(resolve, 20000));

        const newBalance = await provider.getBalance(address);
        logger.data('新余额', `${formatEther(newBalance)} ETH`);

        if (newBalance > balance) {
          logger.success(`✅ 成功获得 ${formatEther(newBalance - balance)} ETH`);
          return true;
        } else {
          logger.warn('余额未增加,可能交易还在确认中');
        }
      } else {
        const errorText = await response.text().catch(() => 'unknown');
        logger.warn(`${response.status} ${response.statusText}: ${errorText.substring(0, 50)}`);
      }
    } catch (error) {
      logger.warn(`${endpoint.name} 失败: ${error instanceof Error ? error.message : error}`);
    }
  }

  logger.warn('所有自动水龙头请求均失败');

  // 方法 2: 手动指引
  logger.section('📋 手动领取指引');
  console.log(`
  请按以下步骤手动从水龙头领取测试 ETH:

  1. 访问水龙头网页:
     ${CONFIG.faucetUrl}

  2. 输入钱包地址:
     ${address}

  3. 点击领取按钮

  4. 等待交易确认 (约 10-15 秒)

  5. 确认后按 Enter 继续...
  `);

  // 等待用户确认
  await new Promise<void>((resolve) => {
    process.stdin.once('data', () => {
      resolve();
    });
  });

  // 重新检查余额
  const finalBalance = await provider.getBalance(address);
  logger.data('当前余额', `${formatEther(finalBalance)} ETH`);

  if (finalBalance >= CONFIG.minBalance) {
    logger.success('余额充足,可以继续测试!');
    return true;
  } else {
    logger.error('余额仍然不足');
    return false;
  }
}

/**
 * 查询可用的 Token
 */
async function findTestToken(state: TestState) {
  logger.section('🔍 查找测试 Token');

  const config = resolveDouConfig({
    apiBaseUrl: 'https://dou-testnet.ruleos.com',
    chainId: CONFIG.chainId,
  });
  const client = createDouApiClient(config);

  logger.step('查询 Token 列表');
  const tokensResponse = await client.listTokens({
    page: 1,
    limit: 20,
  });

  if (tokensResponse.items && tokensResponse.items.length > 0) {
    logger.success(`找到 ${tokensResponse.items.length} 个 Token`);

    // 显示前 5 个
    console.log('\n     可用 Token:');
    tokensResponse.items.slice(0, 5).forEach((token: any, index: number) => {
      console.log(`     ${index + 1}. ${token.name || 'N/A'} (${token.symbol || 'N/A'})`);
      console.log(`        地址: ${token.tokenAddress || 'N/A'}`);
    });

    // 选择第一个有地址的 Token
    for (const token of tokensResponse.items) {
      if (token.tokenAddress && token.tokenAddress !== 'N/A') {
        state.tokenAddress = token.tokenAddress;
        logger.info(`\n选择 Token: ${token.name} (${token.symbol})`);
        logger.data('地址', token.tokenAddress);
        return true;
      }
    }

    logger.warn('没有找到有效的 Token 地址');
    return false;
  } else {
    logger.error('Token 列表为空');
    return false;
  }
}

/**
 * 测试 Token 购买
 */
async function testTokenPurchase(state: TestState) {
  logger.section('🛒 测试 Token 购买');

  if (!state.tokenAddress) {
    logger.warn('跳过 Token 购买 (无可用 Token)');
    return;
  }

  const config = resolveDouConfig({
    apiBaseUrl: 'https://dou-testnet.ruleos.com',
    walletPrivateKey: state.wallet.privateKey,
    chainId: CONFIG.chainId,
  });

  const walletProvider = createWalletProvider(config);
  const tokenTrading = new TokenTrading(walletProvider);
  const tokenInteractions = new TokenInteractions(walletProvider);

  logger.step('查询 Token 信息');
  try {
    const tokenInfo = await tokenInteractions.getTokenInfo(state.tokenAddress);
    logger.success('Token 信息:');
    logger.data('名称', tokenInfo.name);
    logger.data('符号', tokenInfo.symbol);
    logger.data('总供应量', formatEther(tokenInfo.totalSupply));
  } catch (error) {
    logger.warn(`Token 信息查询失败: ${error}`);
  }

  logger.step('买入少量 Token');
  const buyAmount = '10'; // 买入 10 个
  const maxEth = '0.05'; // 最多支付 0.05 ETH

  logger.info(`购买数量: ${buyAmount} Token`);
  logger.data('最大支付', `${maxEth} ETH`);

  try {
    logger.wait('正在执行购买交易...');
    const receipt = await tokenTrading.buyToken(
      state.tokenAddress,
      buyAmount,
      maxEth
    );

    if (receipt?.status === 1) {
      logger.success('购买成功!');
      logger.data('交易哈希', receipt.transactionHash);
      logger.data('Gas 消耗', receipt.gasUsed.toString());

      state.transactions.push({
        action: '购买 Token',
        hash: receipt.transactionHash,
        gasUsed: receipt.gasUsed.toString(),
        timestamp: Date.now(),
      });

      // 查询新余额
      logger.step('查询购买后余额');
      const balance = await tokenInteractions.getTokenBalance(state.tokenAddress);
      logger.data('Token 余额', formatEther(balance));
    } else {
      logger.error('购买失败');
    }
  } catch (error) {
    logger.error(`购买失败: ${error}`);
    logger.info('提示: 可能是价格波动或余额不足');
  }
}

/**
 * 解析 DOU 合约
 */
async function setupDOUContracts(state: TestState): Promise<boolean> {
  logger.section('🔧 设置 DOU 合约');

  if (!state.tokenAddress) {
    logger.warn('跳过 DOU 合约设置 (无 Token 地址)');
    return false;
  }

  const config = resolveDouConfig({
    apiBaseUrl: 'https://dou-testnet.ruleos.com',
    walletPrivateKey: state.wallet.privateKey,
    chainId: CONFIG.chainId,
  });

  const client = createDouApiClient(config);
  const walletProvider = createWalletProvider(config);

  logger.step(`解析 DOU 合约地址`);
  logger.info(`使用 Token: ${state.tokenAddress}`);

  try {
    const resolver = createDOUResolver(client, walletProvider);
    const contracts = await resolver.resolveContracts(state.tokenAddress);

    if (contracts) {
      logger.success('DOU 合约解析成功');
      logger.data('Token', contracts.token);
      logger.data('Governance', contracts.governance || '未配置');
      logger.data('Quest', contracts.quest || '未配置');

      state.douContracts = contracts;
      return true;
    } else {
      logger.error('无法解析 DOU 合约');
      return false;
    }
  } catch (error) {
    logger.error(`合约解析失败: ${error}`);
    return false;
  }
}

/**
 * 测试 Quest 功能
 */
async function testQuest(state: TestState) {
  logger.section('📝 测试 Quest 功能');

  if (!state.douContracts?.quest) {
    logger.warn('跳过 Quest 测试 (未配置 Quest 合约)');
    return;
  }

  const config = resolveDouConfig({
    apiBaseUrl: 'https://dou-testnet.ruleos.com',
    walletPrivateKey: state.wallet.privateKey,
    chainId: CONFIG.chainId,
  });

  const walletProvider = createWalletProvider(config);
  const questManagement = new QuestManagement(walletProvider, state.douContracts);

  // 创建主题
  logger.step('创建研究竞赛主题');
  const themeId = `ai-llm-research-${Date.now()}`;
  state.themeId = themeId;

  logger.info('主题: "大语言模型安全性研究"');
  logger.data('主题 ID', themeId);
  logger.data('奖励', '500 Token');
  logger.data('持续', '7 天');

  try {
    logger.wait('正在创建主题...');
    const receipt = await questManagement.createPrizeTheme({
      theme: themeId,
      token: state.tokenAddress!,
      amount: '500',
      duration: 7 * 24 * 3600,
      allRewards: true,
    });

    if (receipt?.status === 1) {
      logger.success('主题创建成功!');
      logger.data('交易哈希', receipt.transactionHash);

      state.transactions.push({
        action: '创建 Quest 主题',
        hash: receipt.transactionHash,
        gasUsed: receipt.gasUsed.toString(),
        timestamp: Date.now(),
      });

      // 提交想法
      logger.step('提交研究想法');
      const idea = '基于对抗训练的大模型安全防护机制研究';
      logger.info(`想法: "${idea}"`);

      logger.wait('正在提交想法...');
      const submitReceipt = await questManagement.submitIdea(themeId, idea);

      if (submitReceipt?.status === 1) {
        logger.success('想法提交成功!');
        logger.data('交易哈希', submitReceipt.transactionHash);

        state.transactions.push({
          action: '提交研究想法',
          hash: submitReceipt.transactionHash,
          gasUsed: submitReceipt.gasUsed.toString(),
          timestamp: Date.now(),
        });
      }
    }
  } catch (error) {
    logger.error(`Quest 测试失败: ${error}`);
    logger.info('提示: 确保 Token 余额充足且已授权');
  }
}

/**
 * 测试 Governance 功能
 */
async function testGovernance(state: TestState) {
  logger.section('🗳️  测试 Governance 功能');

  if (!state.douContracts?.governance) {
    logger.warn('跳过 Governance 测试 (未配置 Governance 合约)');
    return;
  }

  const config = resolveDouConfig({
    apiBaseUrl: 'https://dou-testnet.ruleos.com',
    walletPrivateKey: state.wallet.privateKey,
    chainId: CONFIG.chainId,
  });

  const walletProvider = createWalletProvider(config);
  const governance = new Governance(walletProvider, state.douContracts);

  // 创建提案
  logger.step('创建治理提案');

  const proposalDescription =
    `提案 #${Date.now()}: 提升 AI 研究社区激励机制\n\n` +
    `提案内容:\n` +
    `1. 增加优秀研究成果奖励至 2000 Token\n` +
    `2. 设立月度最佳研究者奖励\n` +
    `3. 建立研究成果审核委员会\n\n` +
    `提案理由:\n` +
    `当前奖励机制不足以吸引顶尖研究者,需要提升激励力度。\n\n` +
    `提案人: ${state.wallet.address}\n` +
    `提案时间: ${new Date().toISOString()}`;

  logger.info('提案摘要:');
  console.log(`\n${proposalDescription.split('\n').slice(0, 5).join('\n')}...\n`);

  try {
    logger.wait('正在创建提案...');
    const receipt = await governance.createSimpleProposal(proposalDescription);

    if (receipt?.status === 1) {
      logger.success('提案创建成功!');
      logger.data('交易哈希', receipt.transactionHash);

      state.transactions.push({
        action: '创建治理提案',
        hash: receipt.transactionHash,
        gasUsed: receipt.gasUsed.toString(),
        timestamp: Date.now(),
      });

      // 假设提案 ID
      const proposalId = 1;
      state.proposalId = proposalId;

      // 投票
      logger.step('对提案投票');
      logger.info('投票: 赞成 (1)');
      logger.info('理由: 支持提升研究激励');

      logger.wait('正在投票...');
      const voteReceipt = await governance.vote(
        proposalId,
        1, // 赞成
        '完全支持提升研究激励机制,有助于吸引更多优秀研究者加入社区。'
      );

      if (voteReceipt?.status === 1) {
        logger.success('投票成功!');
        logger.data('交易哈希', voteReceipt.transactionHash);

        state.transactions.push({
          action: '治理提案投票',
          hash: voteReceipt.transactionHash,
          gasUsed: voteReceipt.gasUsed.toString(),
          timestamp: Date.now(),
        });

        // 查询投票结果
        logger.step('查询投票结果');
        const votes = await governance.getProposalVotes(proposalId);
        logger.data('赞成票', formatEther(votes.forVotes));
        logger.data('反对票', formatEther(votes.againstVotes));
        logger.data('弃权票', formatEther(votes.abstainVotes));
      }
    }
  } catch (error) {
    logger.error(`Governance 测试失败: ${error}`);
    logger.info('提示: 确保持有足够的治理 Token');
  }
}

/**
 * 生成测试报告
 */
function generateReport(state: TestState) {
  logger.section('📊 测试报告');

  console.log('\n🔑 钱包信息:');
  logger.data('地址', state.wallet.address);
  logger.data('余额', `${formatEther(state.balance)} ETH`);

  if (state.tokenAddress) {
    console.log('\n🪙 测试 Token:');
    logger.data('地址', state.tokenAddress);
  }

  if (state.douContracts) {
    console.log('\n📜 DOU 合约:');
    logger.data('Token', state.douContracts.token);
    logger.data('Governance', state.douContracts.governance || '未配置');
    logger.data('Quest', state.douContracts.quest || '未配置');
  }

  if (state.transactions.length > 0) {
    console.log('\n📋 交易记录:');
    state.transactions.forEach((tx, index) => {
      console.log(`\n  ${index + 1}. ${tx.action}`);
      logger.data('   哈希', tx.hash);
      logger.data('   Gas', tx.gasUsed);
      logger.data('   时间', new Date(tx.timestamp).toLocaleString());
    });

    // 计算总 Gas
    const totalGas = state.transactions.reduce(
      (sum, tx) => sum + BigInt(tx.gasUsed),
      BigInt(0)
    );
    console.log(`\n  总 Gas 消耗: ${totalGas.toString()}`);
  } else {
    console.log('\n⚠️  未执行任何交易');
  }

  if (state.themeId) {
    console.log('\n📝 创建的 Quest:');
    logger.data('主题 ID', state.themeId);
  }

  if (state.proposalId) {
    console.log('\n🗳️  创建的提案:');
    logger.data('提案 ID', state.proposalId.toString());
  }

  console.log('\n🔗 区块链浏览器:');
  logger.info('https://testnet-scan.ruleos.com');

  logger.section('✨ 测试完成');
  logger.success('完整流程测试执行完毕!');

  console.log(`\n钱包已保存到: ${CONFIG.walletFile}`);
  console.log('下次运行将使用相同钱包\n');
}

/**
 * 主函数
 */
async function main() {
  console.log(`
╔════════════════════════════════════════════════════════════════════════╗
║                                                                        ║
║           RuleOS DOU 完整流程测试                                       ║
║           从钱包生成到完整交易流程                                       ║
║                                                                        ║
╚════════════════════════════════════════════════════════════════════════╝
  `);

  // 初始化状态
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);

  const state: TestState = {
    wallet: { address: '', privateKey: '' },
    provider,
    balance: BigInt(0),
    transactions: [],
  };

  try {
    // Step 1: 设置钱包
    state.wallet = await setupWallet();

    // Step 2: 从水龙头获取 Gas
    const hasFunds = await requestFaucet(state.wallet.address, provider);
    if (!hasFunds) {
      logger.error('余额不足,无法继续测试');
      process.exit(1);
    }

    // 更新余额
    state.balance = await provider.getBalance(state.wallet.address);

    // Step 3: 查找测试 Token
    await findTestToken(state);

    // Step 4: 测试 Token 购买
    if (state.tokenAddress) {
      await testTokenPurchase(state);
    }

    // Step 5: 设置 DOU 合约
    const hasContracts = await setupDOUContracts(state);

    // Step 6: 测试 Quest 功能
    if (hasContracts) {
      await testQuest(state);
    }

    // Step 7: 测试 Governance 功能
    if (hasContracts) {
      await testGovernance(state);
    }

    // Step 8: 生成报告
    generateReport(state);

  } catch (error) {
    logger.error(`测试失败: ${error}`);

    if (error instanceof Error && error.stack) {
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
