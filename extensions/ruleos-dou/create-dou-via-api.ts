#!/usr/bin/env node
/**
 * 通过 API 创建 DOU
 * 1. 调用 pre API 获取接收地址
 * 2. 向地址转账
 * 3. 等待后台创建 DOU
 */

import { Wallet, JsonRpcProvider, parseEther, formatEther } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  chainId: 801,
  walletFile: '.test-wallet.json',
};

class Logger {
  info(msg: string) { console.log(`  ℹ️  ${msg}`); }
  success(msg: string) { console.log(`  ✅ ${msg}`); }
  error(msg: string) { console.log(`  ❌ ${msg}`); }
  warn(msg: string) { console.log(`  ⚠️  ${msg}`); }
  data(label: string, value: any) { console.log(`     ${label}: ${value}`); }
}

const logger = new Logger();

/**
 * 生成钱包签名
 */
async function generateWalletSignature(wallet: Wallet, message: string) {
  return await wallet.signMessage(message);
}

/**
 * 调用 pre API 获取接收地址
 */
async function getReceiveAddress(tokenName: string, tokenSymbol: string, walletAddress: string, signature: string) {
  logger.info('调用 pre API...');

  const url = `${CONFIG.apiBaseUrl}/api/v1/organization/token/launch/pre`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0',
        'X-Wallet-Address': walletAddress,
        'X-Wallet-Signature': signature,
      },
      body: JSON.stringify({
        tokenName,
        tokenSymbol,
        chainId: CONFIG.chainId,
        walletAddress,
      }),
    });

    const data = await response.json();

    logger.data('状态码', response.status);
    logger.data('响应', JSON.stringify(data, null, 2));

    if (data.code === 200 && data.data?.receiveAddress) {
      logger.success('获取接收地址成功!');
      logger.data('接收地址', data.data.receiveAddress);
      return data.data;
    } else {
      logger.error('获取失败: ' + (data.msg || '未知错误'));
      return null;
    }
  } catch (error: any) {
    logger.error('API 调用失败: ' + error.message);
    return null;
  }
}

/**
 * 向接收地址转账
 */
async function sendPayment(receiveAddress: string, amount: string) {
  logger.info(`向 ${receiveAddress} 转账 ${amount} ETH...`);

  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const wallet = new Wallet(walletData.privateKey);
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const connectedWallet = wallet.connect(provider);

  try {
    const tx = await connectedWallet.sendTransaction({
      to: receiveAddress,
      value: parseEther(amount),
    });

    logger.success('交易已发送!');
    logger.data('哈希', tx.hash);

    logger.info('等待确认...');
    const receipt = await tx.wait();

    logger.success('交易已确认!');
    logger.data('Gas 消耗', receipt!.gasUsed.toString());
    logger.data('区块号', receipt!.blockNumber);

    return receipt;
  } catch (error: any) {
    logger.error('转账失败: ' + error.message);
    return null;
  }
}

/**
 * 轮询检查 DOU 创建状态
 */
async function checkCreationStatus(receiveAddress: string, maxAttempts = 60) {
  logger.info('开始检查创建状态...');
  logger.info('预计需要几分钟，请耐心等待...');

  for (let i = 0; i < maxAttempts; i++) {
    await new Promise(resolve => setTimeout(resolve, 10000)); // 每 10 秒检查一次

    logger.info(`检查第 ${i + 1}/${maxAttempts} 次...`);

    try {
      // 查询组织列表，看是否有新创建的
      const response = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/list`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          page: 1,
          size: 5,
          chainId: CONFIG.chainId,
        }),
      });

      const data = await response.json();

      if (data.code === 200 && data.data?.data) {
        const latestOrg = data.data.data[0];

        logger.info(`最新 DOU: ${latestOrg.name} (ID: ${latestOrg.id})`);

        // 检查是否有完整的合约信息
        if (latestOrg.tokenLaunchInfo?.status === 'Success') {
          logger.success('🎉 DOU 创建成功!');
          logger.data('DOU ID', latestOrg.id);
          logger.data('名称', latestOrg.name);
          logger.data('代码', latestOrg.code);
          logger.data('Token', latestOrg.tokenLaunchInfo.token);
          logger.data('Governor', latestOrg.tokenLaunchInfo.governor);
          return latestOrg;
        }
      }
    } catch (error: any) {
      logger.warn('检查失败: ' + error.message);
    }
  }

  logger.warn('超时：创建状态检查达到最大次数');
  return null;
}

async function main() {
  console.log('\n' + '═'.repeat(80));
  console.log('  🚀 通过 API 创建 DOU');
  console.log('═'.repeat(80));

  // 加载钱包
  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const wallet = new Wallet(walletData.privateKey);
  logger.data('钱包地址', walletData.address);

  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const balance = await provider.getBalance(walletData.address);
  logger.data('余额', formatEther(balance) + ' ETH');

  // DOU 参数
  const tokenName = 'TestDOU' + Date.now().toString().slice(-4);
  const tokenSymbol = 'TEST' + Date.now().toString().slice(-4);

  logger.data('Token 名称', tokenName);
  logger.data('Token 符号', tokenSymbol);

  // 生成签名
  logger.info('生成钱包签名...');
  const message = `Create DOU: ${tokenName}\nTimestamp: ${Date.now()}`;
  const signature = await generateWalletSignature(wallet, message);
  logger.data('签名', signature.substring(0, 20) + '...');

  console.log('\n' + '═'.repeat(80));
  console.log('  步骤 1: 获取接收地址');
  console.log('═'.repeat(80));

  const preResult = await getReceiveAddress(tokenName, tokenSymbol, walletData.address, signature);

  if (!preResult?.receiveAddress) {
    logger.error('无法获取接收地址，终止');
    return;
  }

  console.log('\n' + '═'.repeat(80));
  console.log('  步骤 2: 发送支付');
  console.log('═'.repeat(80));

  const paymentAmount = '0.01'; // 支付金额（根据实际需求调整）
  logger.data('支付金额', paymentAmount + ' ETH');

  const receipt = await sendPayment(preResult.receiveAddress, paymentAmount);

  if (!receipt) {
    logger.error('支付失败，终止');
    return;
  }

  console.log('\n' + '═'.repeat(80));
  console.log('  步骤 3: 等待 DOU 创建');
  console.log('═'.repeat(80));

  const result = await checkCreationStatus(preResult.receiveAddress);

  if (result) {
    console.log('\n' + '═'.repeat(80));
    console.log('  ✨ 创建完成!');
    console.log('═'.repeat(80));
    logger.success('DOU 已成功创建并部署!');
  } else {
    console.log('\n' + '═'.repeat(80));
    console.log('  ⚠️  创建状态未知');
    console.log('═'.repeat(80));
    logger.warn('可以稍后手动查看组织列表确认');
  }
}

main().catch(console.error);
