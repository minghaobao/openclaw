#!/usr/bin/env node
/**
 * 直接通过 API 创建 DOU 测试
 *
 * 不使用浏览器，直接调用 API 端点
 */

import { Wallet, JsonRpcProvider, formatEther, hashMessage, SigningKey } from 'ethers';
import { readFileSync, writeFileSync } from 'fs';

// 配置
const CONFIG = {
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  chainId: 801,
  walletFile: '.test-wallet.json',
};

// 日志工具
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
 * 生成签名
 */
async function signMessage(wallet: Wallet, message: string): Promise<string> {
  return await wallet.signMessage(message);
}

/**
 * 尝试不同的 API 端点创建 DOU
 */
async function testCreateDOU() {
  logger.section('第一步: 准备钱包和参数');

  const wallet = loadWallet();
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const connectedWallet = wallet.connect(provider);

  logger.data('钱包地址', wallet.address);

  const balance = await provider.getBalance(wallet.address);
  logger.data('余额', formatEther(balance) + ' ETH');

  // 测试参数
  const tokenName = 'TESTDOU' + Date.now().toString().slice(-4);
  const timestamp = Date.now();

  logger.data('Token 名称', tokenName);

  // 准备各种可能的请求体
  const requestBodies = [
    {
      name: '方案1: 简单参数',
      endpoint: '/api/v1/organization/create',
      body: {
        tokenName,
        chainId: CONFIG.chainId,
        walletAddress: wallet.address,
      },
    },
    {
      name: '方案2: 包含支付代币',
      endpoint: '/api/v1/organization/create',
      body: {
        tokenName,
        tokenSymbol: tokenName,
        paymentToken: 'ETH',
        chainId: CONFIG.chainId,
        creator: wallet.address,
      },
    },
    {
      name: '方案3: Deploy 端点',
      endpoint: '/api/v1/organization/deploy',
      body: {
        name: tokenName,
        symbol: tokenName,
        chain: CONFIG.chainId,
        owner: wallet.address,
      },
    },
    {
      name: '方案4: Launch API',
      endpoint: '/launch-api/v1/organization/create',
      body: {
        tokenName,
        chainId: CONFIG.chainId,
        address: wallet.address,
      },
    },
    {
      name: '方案5: 包含签名',
      endpoint: '/api/v1/organization/create',
      body: {
        tokenName,
        chainId: CONFIG.chainId,
        walletAddress: wallet.address,
        signature: '', // 将在调用时填充
        timestamp,
      },
    },
  ];

  logger.section('第二步: 尝试各种 API 端点');

  for (const test of requestBodies) {
    logger.info(`\n测试: ${test.name}`);
    logger.data('端点', test.endpoint);

    try {
      // 如果需要签名
      if ('signature' in test.body && test.body.signature === '') {
        const message = `Create DOU: ${tokenName}\nChain: ${CONFIG.chainId}\nTimestamp: ${timestamp}`;
        test.body.signature = await signMessage(wallet, message);
        logger.data('签名消息', message);
      }

      logger.data('请求体', JSON.stringify(test.body, null, 2));

      const response = await fetch(`${CONFIG.apiBaseUrl}${test.endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'token': 'undefined',
          'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
          'Referer': 'https://dou-testnet.ruleos.com/deploy',
          'Origin': 'https://dou-testnet.ruleos.com',
        },
        body: JSON.stringify(test.body),
      });

      logger.data('状态码', response.status);

      const responseText = await response.text();
      logger.data('响应', responseText.substring(0, 500));

      if (response.ok) {
        logger.success('✅ 请求成功!');

        try {
          const data = JSON.parse(responseText);

          // 保存结果
          writeFileSync(
            `create-dou-result-${Date.now()}.json`,
            JSON.stringify(data, null, 2),
          );

          logger.success('结果已保存');

          // 检查是否包含合约地址
          if (data.contracts || data.data?.contracts) {
            logger.success('🎉 DOU 创建成功!');
            logger.data('合约信息', JSON.stringify(data.contracts || data.data.contracts, null, 2));
            return data;
          }
        } catch (e) {
          // 不是 JSON 响应
        }
      } else {
        logger.warn(`请求失败: ${response.status} ${response.statusText}`);
      }
    } catch (error: any) {
      logger.error(`错误: ${error.message}`);
    }

    // 等待一下避免请求过快
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  logger.section('第三步: 尝试获取现有 DOU 信息');

  // 尝试通过 Token 列表 API 查看是否有我们的 Token
  try {
    logger.info('查询 Token 列表...');

    const response = await fetch(
      `${CONFIG.apiBaseUrl}/launch-api/v2/tokeninfo/tokens`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'token': 'undefined',
        },
        body: JSON.stringify({
          chainid: 0,
          mode: 'BondingCurve',
          userAddress: wallet.address,
          order: 'desc',
          orderColumn: 'deployTime',
          page: 1,
          size: 10,
          hotToken: true,
        }),
      },
    );

    if (response.ok) {
      const data = await response.json();
      logger.success('Token 列表获取成功');

      if (data.data?.tokens?.length > 0) {
        logger.info('最新的 Token:');
        data.data.tokens.slice(0, 3).forEach((token: any, i: number) => {
          logger.data(`${i + 1}. ${token.symbol}`, token.tokenAddress);
        });
      }
    }
  } catch (error: any) {
    logger.error(`查询失败: ${error.message}`);
  }

  logger.section('第四步: 尝试直接部署合约');

  logger.info('如果 API 不可用，可以尝试直接部署智能合约');
  logger.data('方法', '使用 ethers.js 部署 DOU 合约工厂');
  logger.warn('需要知道 DOU Factory 合约地址');

  logger.section('📋 测试总结');

  logger.info('所有 API 端点已测试');
  logger.warn('如果都失败，可能需要:');
  logger.data('1', '在浏览器中手动创建，监控网络请求');
  logger.data('2', '联系 RuleOS 团队获取 API 文档');
  logger.data('3', '直接部署智能合约（需要工厂合约地址）');
}

/**
 * 主函数
 */
async function main() {
  logger.section('🚀 直接 API 创建 DOU 测试');

  try {
    await testCreateDOU();
  } catch (error: any) {
    logger.error('测试失败: ' + error.message);
    console.error(error);
    process.exit(1);
  }

  logger.section('✨ 测试完成');
}

main().catch(console.error);
