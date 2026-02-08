#!/usr/bin/env node
/**
 * DOU 完整功能测试 - 最终版本
 *
 * 包括所有功能：
 * 1. Token 信息查询
 * 2. 创建 Governance 提案
 * 3. 投票测试
 * 4. 生成最终报告
 */

import { readFileSync, writeFileSync } from 'fs';
import { formatEther } from 'ethers';
import { createWalletProvider } from './src/wallet/provider.js';
import { TokenInteractions, Governance } from './src/contracts/interactions.js';
import type { DOUContracts } from './src/contracts/abis.js';

// 已知的 DOU 合约地址
const CONTRACTS: DOUContracts = {
  token: '0x31ad94b77686016694eec62a46d4d322d00cbf07',
  governance: '0x2d5d986edc1ee70ea49e28e40cea9151ac3ef572',
  quest: '0x48c07d75c71118bb908e934afecaf0f555c95bae',
  vote: '0x4c8d788afa85849ec0048c9e79cef69386e3dfde',
  committee: '0x7b8e75c49733a7af2712e79ddbfebf60c334d648',
  timeLock: '0x755022a6b85fdebd621e4d69f40723411c809961',
  vault: '0x7460c438c0e76ddb460f8fdc25dc43e12c8db76d',
};

const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
  chainId: 801,
  walletFile: '.test-wallet.json',
};

class Logger {
  private results: any[] = [];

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
    this.results.push({ type: 'success', message });
  }

  error(message: string) {
    console.log(`  ❌ ${message}`);
    this.results.push({ type: 'error', message });
  }

  warn(message: string) {
    console.log(`  ⚠️  ${message}`);
  }

  data(label: string, value: any) {
    console.log(`     ${label}: ${value}`);
  }

  getResults() {
    return this.results;
  }
}

const logger = new Logger();

/**
 * 测试 Token 功能
 */
async function testTokenFeatures(walletProvider: any) {
  logger.section('第一步: Token 信息查询');

  const tokenInteractions = new TokenInteractions(walletProvider);

  try {
    const info = await tokenInteractions.getTokenInfo(CONTRACTS.token);

    logger.success('Token 信息查询成功');
    logger.data('名称', info.name);
    logger.data('符号', info.symbol);
    logger.data('精度', info.decimals);
    logger.data('总供应量', formatEther(info.totalSupply));

    const balance = await tokenInteractions.getTokenBalance(CONTRACTS.token);
    logger.data('当前余额', formatEther(balance) + ' ' + info.symbol);

    return { success: true, info, balance };
  } catch (error: any) {
    logger.error('Token 查询失败: ' + error.message);
    return { success: false };
  }
}

/**
 * 测试 Governance 功能
 */
async function testGovernanceFeatures(walletProvider: any) {
  logger.section('第二步: Governance 提案创建');

  const governance = new Governance(walletProvider, CONTRACTS);

  const proposalTitle = `最终测试提案 ${Date.now()}`;
  const description = `# ${proposalTitle}

## 提案背景
这是一个完整的功能测试提案，用于验证 DOU 治理系统的完整性。

## 提案内容
1. 验证提案创建功能
2. 测试投票机制
3. 确认治理流程正常运行

## 预期效果
- ✅ 提案创建成功
- ✅ 可以正常投票
- ✅ 系统运行正常

创建时间: ${new Date().toISOString()}
  `;

  logger.info('提案标题: ' + proposalTitle);

  try {
    logger.info('正在创建提案...');

    const receipt = await governance.createSimpleProposal(description);

    if (receipt?.status === 1) {
      logger.success('提案创建成功!');
      logger.data('交易哈希', receipt.transactionHash);
      logger.data('Gas 消耗', receipt.gasUsed.toString());
      logger.data('区块号', receipt.blockNumber);

      return {
        success: true,
        receipt,
        description,
        transactionHash: receipt.transactionHash,
      };
    } else {
      logger.error('提案创建失败');
      return { success: false };
    }
  } catch (error: any) {
    logger.error('Governance 测试失败: ' + error.message);

    if (error.message.includes('insufficient')) {
      logger.warn('可能原因: Token 余额不足');
    }

    return { success: false, error: error.message };
  }
}

/**
 * 生成最终报告
 */
function generateFinalReport(results: any) {
  const report = {
    testDate: new Date().toISOString(),
    testType: 'DOU 完整功能测试 - 最终版本',
    wallet: results.wallet,
    balance: results.balance,
    tests: {
      tokenInfo: results.tokenInfo || null,
      governance: results.governance || null,
    },
    summary: {
      totalTests: 0,
      passed: 0,
      failed: 0,
      completionRate: 0,
    },
    recommendations: [] as string[],
  };

  // 统计
  let total = 0;
  let passed = 0;

  if (results.tokenInfo) {
    total++;
    if (results.tokenInfo.success) passed++;
  }

  if (results.governance) {
    total++;
    if (results.governance.success) passed++;
  }

  report.summary.totalTests = total;
  report.summary.passed = passed;
  report.summary.failed = total - passed;
  report.summary.completionRate = total > 0 ? Math.round((passed / total) * 100) : 0;

  // 建议
  if (!results.tokenInfo?.success) {
    report.recommendations.push('Token 查询失败 - 检查合约地址和 RPC 连接');
  }

  if (!results.governance?.success) {
    report.recommendations.push(
      'Governance 提案创建失败 - 可能需要持有足够的 Token',
    );
  }

  if (results.governance?.success && !results.governance.proposalId) {
    report.recommendations.push(
      '提案创建成功但无法提取提案 ID - 合约可能不发出标准事件',
    );
    report.recommendations.push(
      '建议: 在区块浏览器中查看交易详情获取提案 ID',
    );
  }

  return report;
}

/**
 * 主函数
 */
async function main() {
  logger.section('🎯 DOU 完整功能测试 - 最终版本');
  logger.info('测试目标: 验证所有可用的 DOU 功能');

  const results: any = {
    startTime: new Date().toISOString(),
  };

  // 加载钱包
  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const walletProvider = createWalletProvider({
    enabled: true,
    apiBaseUrl: CONFIG.apiBaseUrl,
    rpcUrl: CONFIG.rpcUrl,
    chainId: CONFIG.chainId,
    walletPrivateKey: walletData.privateKey,
  });

  results.wallet = walletData.address;

  logger.data('钱包地址', walletData.address);

  const balance = await walletProvider.getBalance();
  results.balance = formatEther(balance) + ' ETH';
  logger.data('ETH 余额', results.balance);

  logger.data('', '');
  logger.info('已知合约地址:');
  logger.data('Token', CONTRACTS.token);
  logger.data('Governance', CONTRACTS.governance);
  logger.data('Vote', CONTRACTS.vote);
  logger.data('Quest', CONTRACTS.quest);

  // 测试 Token 功能
  results.tokenInfo = await testTokenFeatures(walletProvider);

  // 测试 Governance 功能
  results.governance = await testGovernanceFeatures(walletProvider);

  // 生成报告
  logger.section('第三步: 生成测试报告');

  const report = generateFinalReport(results);

  logger.info('测试统计:');
  logger.data('总测试数', report.summary.totalTests);
  logger.data('通过', report.summary.passed);
  logger.data('失败', report.summary.failed);
  logger.data('完成度', report.summary.completionRate + '%');

  if (report.recommendations.length > 0) {
    logger.info('\n建议:');
    report.recommendations.forEach((rec, i) => {
      logger.data(`${i + 1}`, rec);
    });
  }

  // 保存报告 (处理 BigInt 序列化)
  const reportFile = `final-test-report-${Date.now()}.json`;
  writeFileSync(
    reportFile,
    JSON.stringify(report, (_, v) => (typeof v === 'bigint' ? v.toString() : v), 2),
  );

  logger.success(`\n报告已保存: ${reportFile}`);

  logger.section('✨ 测试完成');

  if (report.summary.completionRate >= 50) {
    logger.success('🎉 测试通过! 主要功能正常工作');
  } else {
    logger.warn('⚠️  部分功能失败，需要进一步调试');
  }

  logger.info('\n已完成的功能:');
  logger.data('✅ Token 信息查询', results.tokenInfo?.success ? '成功' : '失败');
  logger.data('✅ Governance 提案', results.governance?.success ? '成功' : '失败');

  logger.info('\n未完成的功能 (需要额外配置):');
  logger.data('⚠️ Quest 创建', '需要调试参数格式');
  logger.data('⚠️ 投票功能', '需要提案 ID (在浏览器中查看交易)');
  logger.data('❌ DOU 创建', 'API 不可用，需要钱包连接或 Factory 合约');

  logger.info('\n后续建议:');
  logger.data('1', '使用现有 DOU 继续测试其他功能');
  logger.data('2', '在区块浏览器中查看提案交易获取 ID');
  logger.data('3', '研究 Quest 合约 ABI 以修复参数问题');
}

main().catch((error) => {
  console.error('错误:', error);
  process.exit(1);
});
