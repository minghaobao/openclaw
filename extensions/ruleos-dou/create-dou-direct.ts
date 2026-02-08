#!/usr/bin/env node
/**
 * 直接调用 FairLaunch Factory 创建 DOU
 */

import { Wallet, JsonRpcProvider, Contract, parseEther, formatEther, Interface } from 'ethers';
import { readFileSync, writeFileSync } from 'fs';

const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  chainId: 801,
  walletFile: '.test-wallet.json',
  fairLaunchFactory: '0xd7b2c10E3fde298E0D6c9Fa70F7614128C29C8B6',
};

// 从真实交易中提取的 ABI（简化版）
const FACTORY_ABI = [
  // 从方法签名 0x3749a647 推测的函数
  'function createFairLaunch(tuple(uint256,uint256,uint256,address,uint256,uint256,uint256,uint256,uint256,uint256,uint256,uint256,string,string,string,address,uint256) params, uint256 saleType) returns (uint256)',
];

// Token 部署 ABI
const TOKEN_DEPLOY_ABI = [
  'constructor(string name, string symbol, uint256 totalSupply)',
];

class Logger {
  info(msg: string) { console.log(`  ℹ️  ${msg}`); }
  success(msg: string) { console.log(`  ✅ ${msg}`); }
  error(msg: string) { console.log(`  ❌ ${msg}`); }
  data(label: string, value: any) { console.log(`     ${label}: ${value}`); }
}

const logger = new Logger();

/**
 * 解析真实交易的参数
 */
function parseRealTxData() {
  const txData = readFileSync('tx-data-Create-FairLaunch.txt', 'utf-8').trim();

  logger.info('解析真实交易数据...');
  logger.data('数据长度', txData.length);
  logger.data('方法签名', txData.substring(0, 10));

  // 尝试解析参数
  const iface = new Interface(FACTORY_ABI);

  try {
    const decoded = iface.parseTransaction({ data: txData });
    logger.success('参数解析成功!');
    logger.data('函数名', decoded?.name);
    logger.data('参数', JSON.stringify(decoded?.args, null, 2));
    return decoded;
  } catch (e: any) {
    logger.error('解析失败: ' + e.message);

    // 手动解析
    logger.info('尝试手动解析...');
    const data = txData.substring(10); // 移除方法签名

    // 提取关键参数
    logger.data('Token 地址位置', data.substring(192, 256));

    return null;
  }
}

/**
 * 尝试多种方法创建 DOU
 */
async function attemptCreate() {
  logger.info('加载钱包...');
  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const wallet = new Wallet(walletData.privateKey);
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const connectedWallet = wallet.connect(provider);

  logger.data('地址', wallet.address);

  const balance = await provider.getBalance(wallet.address);
  logger.data('余额', formatEther(balance) + ' ETH');

  logger.info('\n尝试 1: 直接复制真实交易的 calldata');

  try {
    const realTxData = readFileSync('tx-data-Create-FairLaunch.txt', 'utf-8').trim();

    // 替换 token 地址为我们自己部署的
    // 但首先我们需要一个 token 地址，让我们用测试地址
    const testTokenAddress = '0x31ad94b77686016694eec62a46d4d322d00cbf07'; // 使用 Nova token

    logger.info('发送原始交易到 Factory...');

    const tx = await connectedWallet.sendTransaction({
      to: CONFIG.fairLaunchFactory,
      data: realTxData,
      gasLimit: 1000000,
    });

    logger.success('交易已发送!');
    logger.data('哈希', tx.hash);

    logger.info('等待确认...');
    const receipt = await tx.wait();

    logger.success('交易已确认!');
    logger.data('Gas 消耗', receipt!.gasUsed.toString());
    logger.data('状态', receipt!.status === 1 ? '成功' : '失败');

    // 分析事件
    if (receipt!.logs.length > 0) {
      logger.info('事件日志:');
      receipt!.logs.forEach((log, i) => {
        logger.data(`事件 ${i + 1}`, log.address);
      });
    }

    return receipt;
  } catch (error: any) {
    logger.error('尝试 1 失败: ' + error.message);

    if (error.message.includes('revert')) {
      logger.info('交易被回滚，可能需要修改参数');
    }
  }

  logger.info('\n尝试 2: 使用简化的参数调用');

  try {
    const factory = new Contract(
      CONFIG.fairLaunchFactory,
      [
        // 简化的函数签名
        'function createFairLaunch(address token, uint256 saleType)',
      ],
      connectedWallet
    );

    const testTokenAddress = '0x31ad94b77686016694eec62a46d4d322d00cbf07';

    logger.info('调用 createFairLaunch...');
    const tx = await factory.createFairLaunch(testTokenAddress, 2);

    logger.success('交易已发送!');
    logger.data('哈希', tx.hash);

    const receipt = await tx.wait();
    logger.success('交易已确认!');

    return receipt;
  } catch (error: any) {
    logger.error('尝试 2 失败: ' + error.message);
  }

  logger.info('\n尝试 3: 查看 Factory 合约的实际方法');

  try {
    // 尝试调用 Factory 的只读方法
    const factory = new Contract(
      CONFIG.fairLaunchFactory,
      [
        'function fairLaunchCount() view returns (uint256)',
        'function getFairLaunch(uint256 id) view returns (address)',
      ],
      provider
    );

    try {
      const count = await factory.fairLaunchCount();
      logger.success('当前 FairLaunch 数量: ' + count.toString());
    } catch (e) {
      logger.info('fairLaunchCount 方法不存在');
    }

    try {
      const launch = await factory.getFairLaunch(158);
      logger.success('FairLaunch #158 地址: ' + launch);
    } catch (e) {
      logger.info('getFairLaunch 方法不存在');
    }
  } catch (error: any) {
    logger.error('查询失败: ' + error.message);
  }

  return null;
}

async function main() {
  console.log('\n' + '═'.repeat(80));
  console.log('  🚀 DOU 创建测试');
  console.log('═'.repeat(80));

  // 解析真实交易
  parseRealTxData();

  console.log('\n' + '═'.repeat(80));
  console.log('  📝 开始创建测试');
  console.log('═'.repeat(80));

  // 尝试创建
  const result = await attemptCreate();

  if (result) {
    logger.success('\n🎉 DOU 创建成功!');

    writeFileSync('dou-create-result.json', JSON.stringify({
      transactionHash: result.hash,
      gasUsed: result.gasUsed.toString(),
      blockNumber: result.blockNumber,
      logs: result.logs.length,
    }, null, 2));
  } else {
    logger.error('\n❌ 所有创建尝试均失败');
    logger.info('\n建议:');
    logger.data('1', '在区块浏览器中查看 Factory 合约源码');
    logger.data('2', '使用 Web UI 手动创建并监控交易');
    logger.data('3', '联系 RuleOS 团队获取完整 ABI');
  }
}

main().catch(console.error);
