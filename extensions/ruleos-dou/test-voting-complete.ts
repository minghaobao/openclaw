#!/usr/bin/env node
/**
 * 完整的投票测试
 *
 * 1. 创建新提案
 * 2. 从交易中提取提案 ID (尝试多种方法)
 * 3. 对提案进行投票
 * 4. 查询投票结果
 */

import {
  Wallet,
  JsonRpcProvider,
  Contract,
  formatEther,
  keccak256,
  toUtf8Bytes,
  id,
} from 'ethers';
import { readFileSync } from 'fs';
import { DOU_GOVERNANCE_ABI, DOU_VOTE_ABI } from './src/contracts/abis.js';

// 配置
const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  chainId: 801,
  walletFile: '.test-wallet.json',
  contracts: {
    governance: '0x2d5d986edc1ee70ea49e28e40cea9151ac3ef572',
    vote: '0x4c8d788afa85849ec0048c9e79cef69386e3dfde',
    token: '0x31ad94b77686016694eec62a46d4d322d00cbf07',
  },
};

class Logger {
  section(title: string) {
    console.log('\n' + '═'.repeat(80));
    console.log(`  ${title}`);
    console.log('═'.repeat(80));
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
}

const logger = new Logger();

/**
 * 加载钱包
 */
function loadWallet() {
  const data = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  return new Wallet(data.privateKey);
}

/**
 * 测试完整的投票流程
 */
async function testVoting() {
  logger.section('第一步: 准备环境');

  const wallet = loadWallet();
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const connectedWallet = wallet.connect(provider);

  logger.data('钱包地址', wallet.address);

  const balance = await provider.getBalance(wallet.address);
  logger.data('余额', formatEther(balance) + ' ETH');

  const governance = new Contract(
    CONFIG.contracts.governance,
    DOU_GOVERNANCE_ABI,
    connectedWallet,
  );

  const voteContract = new Contract(
    CONFIG.contracts.vote,
    DOU_VOTE_ABI,
    connectedWallet,
  );

  logger.section('第二步: 创建新提案');

  const proposalTitle = `测试提案 ${Date.now()}`;
  const proposalDescription = `# ${proposalTitle}\n\n这是一个测试提案，用于验证投票功能。\n\n创建时间: ${new Date().toISOString()}`;

  logger.info('提案内容:');
  logger.data('标题', proposalTitle);

  try {
    const tx = await governance.propose(
      [], // targets
      [], // values
      [], // calldatas
      proposalDescription,
    );

    logger.success('提案交易已发送');
    logger.data('交易哈希', tx.hash);

    logger.info('等待交易确认...');
    const receipt = await tx.wait();

    logger.success(`交易已确认 (区块 ${receipt!.blockNumber})`);
    logger.data('Gas 消耗', receipt!.gasUsed.toString());

    logger.section('第三步: 提取提案 ID (尝试多种方法)');

    let proposalId: string | null = null;

    // 方法 1: 从事件中提取
    logger.info('方法 1: 从交易事件中提取');
    logger.data('事件数量', receipt!.logs.length);

    if (receipt!.logs.length > 0) {
      // 尝试解析事件
      const iface = new Interface(DOU_GOVERNANCE_ABI);

      for (const log of receipt!.logs) {
        try {
          const parsed = iface.parseLog({
            topics: [...log.topics],
            data: log.data,
          });

          logger.info(`发现事件: ${parsed?.name}`);

          if (parsed && parsed.name === 'ProposalCreated') {
            proposalId = parsed.args[0].toString();
            logger.success(`从事件中提取到提案 ID: ${proposalId}`);
            break;
          }
        } catch (e) {
          // 无法解析，跳过
        }
      }
    } else {
      logger.warn('交易没有事件日志');
    }

    // 方法 2: 计算提案 ID (OpenZeppelin Governor 标准)
    if (!proposalId) {
      logger.info('方法 2: 根据 OpenZeppelin 标准计算提案 ID');

      // proposalId = hashProposal(targets, values, calldatas, descriptionHash)
      const descriptionHash = keccak256(toUtf8Bytes(proposalDescription));

      logger.data('Description Hash', descriptionHash);

      try {
        // 尝试调用 hashProposal 方法
        const hash = await governance.hashProposal(
          [],
          [],
          [],
          descriptionHash,
        );

        proposalId = hash.toString();
        logger.success(`计算出提案 ID: ${proposalId}`);
      } catch (error: any) {
        logger.warn('hashProposal 方法调用失败: ' + error.message);
      }
    }

    // 方法 3: 查询最新的提案
    if (!proposalId) {
      logger.info('方法 3: 查询合约状态获取最新提案');

      try {
        // 尝试一些可能的方法
        const methods = [
          'proposalCount',
          'latestProposalIds',
          'getLatestProposalId',
        ];

        for (const method of methods) {
          try {
            const result = await governance[method](wallet.address);
            logger.data(method, result.toString());

            if (result && result.toString() !== '0') {
              proposalId = result.toString();
              logger.success(`从 ${method} 获取到提案 ID: ${proposalId}`);
              break;
            }
          } catch (e) {
            // 方法不存在
          }
        }
      } catch (error: any) {
        logger.warn('查询失败: ' + error.message);
      }
    }

    // 方法 4: 使用固定的提案 ID (用于测试)
    if (!proposalId) {
      logger.warn('⚠️  无法自动提取提案 ID');
      logger.info('可以尝试:');
      logger.data('1', '在区块浏览器中查看交易详情');
      logger.data('2', '使用固定的提案 ID (如果知道)');
      logger.data('3', '查看合约源码了解提案 ID 生成规则');

      // 暂时跳过投票
      logger.warn('跳过投票步骤');
      return;
    }

    logger.section('第四步: 对提案投票');

    logger.data('提案 ID', proposalId);
    logger.info('投票选项: 1 = 支持, 0 = 反对, 2 = 弃权');
    logger.data('本次投票', '1 (支持)');

    try {
      const voteTx = await voteContract.castVote(proposalId, 1);

      logger.success('投票交易已发送');
      logger.data('交易哈希', voteTx.hash);

      logger.info('等待交易确认...');
      const voteReceipt = await voteTx.wait();

      logger.success(`投票成功! (区块 ${voteReceipt!.blockNumber})`);
      logger.data('Gas 消耗', voteReceipt!.gasUsed.toString());
    } catch (error: any) {
      logger.error('投票失败: ' + error.message);

      if (error.message.includes('already voted')) {
        logger.warn('该地址已经投过票');
      } else if (error.message.includes('not active')) {
        logger.warn('提案未处于活跃状态 (可能需要等待)');
      }
    }

    logger.section('第五步: 查询投票结果');

    try {
      // 查询提案状态
      const state = await governance.state(proposalId);
      logger.data('提案状态', state.toString());

      const stateNames = [
        'Pending',
        'Active',
        'Canceled',
        'Defeated',
        'Succeeded',
        'Queued',
        'Expired',
        'Executed',
      ];

      logger.data('状态名称', stateNames[Number(state)] || '未知');

      // 查询投票数据
      try {
        const votes = await governance.proposalVotes(proposalId);
        logger.success('投票统计:');
        logger.data('支持票', votes[0]?.toString() || '0');
        logger.data('反对票', votes[1]?.toString() || '0');
        logger.data('弃权票', votes[2]?.toString() || '0');
      } catch (e: any) {
        logger.warn('无法查询投票统计: ' + e.message);
      }
    } catch (error: any) {
      logger.error('查询失败: ' + error.message);
    }
  } catch (error: any) {
    logger.error('测试失败: ' + error.message);
    throw error;
  }

  logger.section('✨ 投票测试完成');
}

async function main() {
  logger.section('🗳️  DOU 投票完整测试');

  try {
    await testVoting();
  } catch (error: any) {
    logger.error('失败: ' + error.message);
    console.error(error);
    process.exit(1);
  }
}

main().catch(console.error);
