#!/usr/bin/env node
/**
 * 分析 DOU 部署交易
 * 从真实的部署交易中找出创建方法
 */

import { JsonRpcProvider, Interface } from 'ethers';
import { writeFileSync } from 'fs';

const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  explorerUrl: 'https://testnet-scan.ruleos.com',
};

// 最新的 DOU (ID 535) 的部署哈希
const DEPLOYMENT_HASHES = {
  tokenDeploy: '0x06e9a3189bcdc6fd28cde1b3d2dae4798665a1e07d7bc361d6294fa78d7a470a',
  createFairLaunch: '0x03a4149a58e21ec143d81e625899b21f5721764024a0ae73130ec487cf5982ed',
  tokenPoolDeploy: '0x82e6136ec0b44652a961ac06725cc8f2aea27827ae86bf3b8f55733e73834e5b',
  depositPool: '0xf963268ad64dd471f715690fa5c249a85dc25aff1f20ccf044fa0af2dc041322',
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

  data(label: string, value: any) {
    console.log(`     ${label}: ${value}`);
  }

  warn(message: string) {
    console.log(`  ⚠️  ${message}`);
  }
}

const logger = new Logger();

/**
 * 分析交易
 */
async function analyzeTx(txHash: string, name: string) {
  logger.section(`分析交易: ${name}`);
  logger.data('哈希', txHash);

  const provider = new JsonRpcProvider(CONFIG.rpcUrl);

  try {
    // 获取交易
    const tx = await provider.getTransaction(txHash);

    if (!tx) {
      logger.warn('交易不存在');
      return null;
    }

    logger.success('交易找到');
    logger.data('From', tx.from);
    logger.data('To', tx.to || '合约创建');
    logger.data('Value', tx.value.toString() + ' Wei');
    logger.data('Gas Price', tx.gasPrice?.toString() || 'N/A');

    // 获取收据
    const receipt = await provider.getTransactionReceipt(txHash);

    if (receipt) {
      logger.data('状态', receipt.status === 1 ? '成功' : '失败');
      logger.data('Gas 消耗', receipt.gasUsed.toString());
      logger.data('区块号', receipt.blockNumber);
      logger.data('合约地址', receipt.contractAddress || 'N/A');
      logger.data('事件数量', receipt.logs.length);

      // 分析交易数据
      if (tx.data && tx.data.length > 10) {
        logger.info('\n交易 Input Data:');
        logger.data('长度', tx.data.length);
        logger.data('方法签名', tx.data.substring(0, 10));

        // 常见的方法签名
        const knownSignatures: Record<string, string> = {
          '0x60806040': '合约创建 (constructor)',
          '0xa9059cbb': 'transfer(address,uint256)',
          '0x23b872dd': 'transferFrom(address,address,uint256)',
          '0x095ea7b3': 'approve(address,uint256)',
          '0x40c10f19': 'mint(address,uint256)',
          '0x42966c68': 'burn(uint256)',
        };

        const sig = tx.data.substring(0, 10);
        if (knownSignatures[sig]) {
          logger.data('方法', knownSignatures[sig]);
        }

        // 保存完整数据
        const filename = `tx-data-${name.replace(/\s+/g, '-')}.txt`;
        writeFileSync(filename, tx.data);
        logger.info(`完整数据已保存: ${filename}`);
      }

      // 保存收据
      const receiptData = {
        transactionHash: receipt.hash,
        from: tx.from,
        to: tx.to,
        contractAddress: receipt.contractAddress,
        status: receipt.status,
        gasUsed: receipt.gasUsed.toString(),
        blockNumber: receipt.blockNumber,
        logs: receipt.logs.map(log => ({
          address: log.address,
          topics: log.topics,
          data: log.data,
        })),
      };

      const filename = `tx-receipt-${name.replace(/\s+/g, '-')}.json`;
      writeFileSync(filename, JSON.stringify(receiptData, null, 2));
      logger.success(`收据已保存: ${filename}`);

      return {
        tx,
        receipt,
      };
    }
  } catch (error: any) {
    logger.warn('分析失败: ' + error.message);
  }

  return null;
}

/**
 * 分析所有部署交易
 */
async function analyzeAllDeployments() {
  logger.section('🔍 DOU 部署交易分析');
  logger.info('分析最新 DOU (ID 535 - MESHES) 的部署过程');

  const results = {
    tokenDeploy: await analyzeTx(DEPLOYMENT_HASHES.tokenDeploy, 'Token Deploy'),
    createFairLaunch: await analyzeTx(DEPLOYMENT_HASHES.createFairLaunch, 'Create FairLaunch'),
    tokenPoolDeploy: await analyzeTx(DEPLOYMENT_HASHES.tokenPoolDeploy, 'TokenPool Deploy'),
    depositPool: await analyzeTx(DEPLOYMENT_HASHES.depositPool, 'Deposit Pool'),
  };

  logger.section('📊 总结');

  logger.info('DOU 创建流程推测:');
  logger.data('1', 'Token Deploy - 部署 ERC20 Token 合约');
  logger.data('2', 'Create FairLaunch - 创建 FairLaunch/Bonding Curve');
  logger.data('3', 'TokenPool Deploy - 部署 TokenPool');
  logger.data('4', 'Deposit Pool - 设置 Deposit Pool');

  logger.info('\n关键发现:');

  if (results.tokenDeploy?.receipt?.contractAddress) {
    logger.success('Token 合约地址: ' + results.tokenDeploy.receipt.contractAddress);
  }

  if (results.tokenPoolDeploy?.receipt?.contractAddress) {
    logger.success('TokenPool 地址: ' + results.tokenPoolDeploy.receipt.contractAddress);
  }

  logger.info('\n这些交易都是从同一个地址发出的:');
  if (results.tokenDeploy?.tx) {
    logger.data('发送者', results.tokenDeploy.tx.from);
  }

  logger.section('💡 创建 DOU 的方法');

  logger.info('方法 1: 通过前端 + 钱包');
  logger.data('', '用户在浏览器中填写表单，钱包签署多笔交易');

  logger.info('\n方法 2: 直接调用智能合约 (推测)');
  logger.data('步骤 1', '部署 Token 合约');
  logger.data('步骤 2', '部署或调用 FairLaunch Factory');
  logger.data('步骤 3', '部署 TokenPool');
  logger.data('步骤 4', '配置 Deposit Pool');
  logger.data('步骤 5', '后端 API 记录所有合约地址');

  logger.info('\n方法 3: 使用 Factory 合约 (如果存在)');
  logger.data('', '可能存在一个 DOU Factory 合约');
  logger.data('', '一次调用部署所有必需的合约');

  logger.section('🔎 下一步行动');

  logger.info('建议:');
  logger.data('1', '查看 Token Deploy 的合约代码');
  logger.data('2', '查找是否有 Factory 合约地址');
  logger.data('3', '分析 createFairLaunch 交易的调用数据');
  logger.data('4', '联系 RuleOS 团队获取完整的部署流程');

  logger.data('', '');
  logger.info('区块浏览器链接:');
  logger.data('Token Deploy', `${CONFIG.explorerUrl}/tx/${DEPLOYMENT_HASHES.tokenDeploy}`);
  logger.data('FairLaunch', `${CONFIG.explorerUrl}/tx/${DEPLOYMENT_HASHES.createFairLaunch}`);
}

async function main() {
  await analyzeAllDeployments();

  logger.section('✨ 分析完成');
}

main().catch(console.error);
