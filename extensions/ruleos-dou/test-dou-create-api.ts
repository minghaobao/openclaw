#!/usr/bin/env node
/**
 * DOU 创建 API 测试
 *
 * 研究并测试创建 DOU 组织的 API 调用
 */

import { Wallet, JsonRpcProvider, parseEther, formatEther } from 'ethers';
import { readFileSync, writeFileSync, existsSync } from 'fs';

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

  data(label: string, value: any) {
    console.log(`     ${label}: ${value}`);
  }
}

const logger = new Logger();

/**
 * 加载钱包
 */
function loadWallet(): { address: string; privateKey: string } {
  if (!existsSync(CONFIG.walletFile)) {
    throw new Error('钱包文件不存在，请先运行其他测试创建钱包');
  }

  const data = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  return data;
}

/**
 * 测试 API 调用
 */
async function testApiCalls() {
  logger.section('第一步: 加载钱包');

  const walletData = loadWallet();
  logger.data('钱包地址', walletData.address);

  const wallet = new Wallet(walletData.privateKey);
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const connectedWallet = wallet.connect(provider);

  // 检查余额
  const balance = await provider.getBalance(wallet.address);
  logger.data('余额', formatEther(balance) + ' ETH');

  logger.section('第二步: 测试组织配置 API');

  try {
    const configResponse = await fetch(
      `${CONFIG.apiBaseUrl}/api/v1/organization/config`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          token: 'undefined',
          'User-Agent':
            'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
          Referer: 'https://dou-testnet.ruleos.com/deploy',
        },
      },
    );

    if (!configResponse.ok) {
      throw new Error(
        `Config API 失败: ${configResponse.status} ${configResponse.statusText}`,
      );
    }

    const configData = await configResponse.json();
    logger.success('获取组织配置成功');
    logger.data('配置', JSON.stringify(configData, null, 2));

    // 保存配置数据
    writeFileSync(
      'organization-config.json',
      JSON.stringify(configData, null, 2),
    );
    logger.info('配置已保存到: organization-config.json');
  } catch (error: any) {
    logger.error('获取配置失败: ' + error.message);
  }

  logger.section('第三步: 尝试查找创建 API');

  logger.info('基于部署页面的行为,可能的 API 端点:');
  logger.data('1', 'POST /api/v1/organization/create');
  logger.data('2', 'POST /api/v1/organization/deploy');
  logger.data('3', 'POST /launch-api/v1/organization/create');

  logger.info('需要的参数可能包括:');
  logger.data('- tokenName', 'Token 名称/符号');
  logger.data('- tokenSymbol', 'Token 符号 (可能与名称相同)');
  logger.data('- paymentToken', '支付代币 (ETH/USDT)');
  logger.data('- chainId', '链 ID (801)');
  logger.data('- walletAddress', '创建者地址');

  logger.section('第四步: 分析');

  logger.info('创建 DOU 组织可能需要以下步骤:');
  logger.data('1', '连接钱包并签名授权');
  logger.data('2', '调用创建 API 获取部署参数');
  logger.data('3', '签署智能合约交易');
  logger.data('4', '广播交易到链上');
  logger.data('5', '等待交易确认');
  logger.data('6', '从交易日志中提取合约地址');

  logger.section('📋 建议的测试方法');

  logger.info(
    '由于创建 DOU 需要浏览器钱包交互,建议使用以下方法之一:',
  );
  logger.data(
    '方法 1',
    '在浏览器开发者工具中手动创建,监控网络请求',
  );
  logger.data('方法 2', '使用 Puppeteer/Playwright 自动化浏览器流程');
  logger.data('方法 3', '逆向工程前端代码,找到完整的 API 调用链');
  logger.data(
    '方法 4',
    '联系 RuleOS 团队获取 API 文档',
  );

  logger.section('✨ 测试完成');
}

/**
 * 主函数
 */
async function main() {
  logger.section('🔍 DOU 创建 API 研究');

  try {
    await testApiCalls();
  } catch (error: any) {
    logger.error('测试失败: ' + error.message);
    console.error(error);
    process.exit(1);
  }
}

main().catch(console.error);
