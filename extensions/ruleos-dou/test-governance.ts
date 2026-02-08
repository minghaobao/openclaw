#!/usr/bin/env node
/**
 * 测试 Governance 功能
 * 使用从 API 获取的真实合约地址
 */

import { readFileSync } from 'fs';
import { createWalletProvider } from './src/wallet/provider.js';
import { Governance } from './src/contracts/interactions.js';
import { formatEther } from 'ethers';

// 从图片 API 响应中提取的合约地址
const CONTRACTS = {
  token: '0x31ad94b77686016694eec62a46d4d322d00cbf07',
  governance: '0x2d5d986edc1ee70ea49e28e40cea9151ac3ef572', // governor
  quest: '0x48c07d75c71118bb908e934afecaf0f555c95bae', // governaceTask
  vote: '0x4c8d788afa85849ec0048c9e79cef69386e3dfde',
  timeLock: '0x755022a6b85fdebd621e4d69f40723411c809961',
  vault: '0x7460c438c0e76ddb460f8fdc25dc43e12c8db76d',
};

async function main() {
  console.log(`
╔════════════════════════════════════════════════════════════════════════╗
║                                                                        ║
║           RuleOS DOU Governance 功能测试                                ║
║                                                                        ║
╚════════════════════════════════════════════════════════════════════════╝
  `);

  // 加载钱包
  const walletData = JSON.parse(readFileSync('.test-wallet.json', 'utf-8'));
  const walletProvider = createWalletProvider({
    enabled: true,
    apiBaseUrl: 'https://dou-testnet.ruleos.com',
    rpcUrl: 'https://rpc-testnet.ruleos.com',
    chainId: 801,
    walletPrivateKey: walletData.privateKey,
  });

  console.log('\n📋 合约地址:');
  console.log(`   Token: ${CONTRACTS.token}`);
  console.log(`   Governance: ${CONTRACTS.governance}`);
  console.log(`   Vote: ${CONTRACTS.vote}`);
  console.log(`   Quest: ${CONTRACTS.quest}`);

  console.log('\n' + '='.repeat(80));
  console.log('  🗳️  测试 1: 创建治理提案');
  console.log('='.repeat(80));

  const governance = new Governance(walletProvider, CONTRACTS);

  try {
    // 创建一个简单的提案
    const description = `
# 提升 AI 研究社区激励机制

## 提案背景
当前研究激励不足,需要优化奖励机制。

## 提案内容
1. 增加研究奖励额度 50%
2. 优化研究评审流程
3. 设立长期研究基金

## 预期效果
- 吸引更多优秀研究者
- 提升研究质量
- 促进社区发展

提案时间: ${new Date().toISOString()}
    `;

    console.log('\n📝 提案描述:');
    console.log(description);
    console.log('\n⏳ 正在创建提案...');

    const receipt = await governance.createSimpleProposal(description);

    if (receipt?.status === 1) {
      console.log('\n✅ 提案创建成功!');
      console.log(`   交易哈希: ${receipt.transactionHash}`);
      console.log(`   Gas 消耗: ${receipt.gasUsed.toString()}`);
      console.log(`   区块号: ${receipt.blockNumber}`);

      // 尝试从事件中提取提案 ID
      if (receipt.logs && receipt.logs.length > 0) {
        console.log(`\n   提案 ID: 查看事件日志`);
        console.log(`   事件数量: ${receipt.logs.length}`);
      }
    } else {
      console.log('\n❌ 提案创建失败');
    }
  } catch (error: any) {
    console.error('\n❌ 测试失败:', error.message);
    if (error.message.includes('revert')) {
      console.log('\n💡 可能的原因:');
      console.log('   1. 钱包地址没有足够的 Token');
      console.log('   2. 不满足创建提案的最小 Token 持有量要求');
      console.log('   3. 合约地址不正确');
      console.log('   4. 合约方法签名不匹配');
    }
  }

  console.log('\n' + '='.repeat(80));
  console.log('  🗳️  测试 2: 查询提案信息 (如果有提案 ID)');
  console.log('='.repeat(80));
  console.log('\n⚠️  需要有效的提案 ID 才能继续测试');

  console.log('\n' + '='.repeat(80));
  console.log('  ✨ 测试完成');
  console.log('='.repeat(80));
}

main().catch((error) => {
  console.error('错误:', error);
  process.exit(1);
});
