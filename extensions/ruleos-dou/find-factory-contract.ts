#!/usr/bin/env node
/**
 * 查找 DOU Factory 合约地址
 *
 * 通过分析现有 DOU 合约找到 Factory
 */

import { JsonRpcProvider, Contract, Interface } from 'ethers';

const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  explorerUrl: 'https://testnet-scan.ruleos.com',
  // 已知的 DOU 合约地址
  knownDOU: {
    token: '0x31ad94b77686016694eec62a46d4d322d00cbf07',
    governance: '0x2d5d986edc1ee70ea49e28e40cea9151ac3ef572',
    quest: '0x48c07d75c71118bb908e934afecaf0f555c95bae',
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

  data(label: string, value: any) {
    console.log(`     ${label}: ${value}`);
  }

  warn(message: string) {
    console.log(`  ⚠️  ${message}`);
  }
}

const logger = new Logger();

/**
 * 查找合约创建交易
 */
async function findFactoryContract() {
  logger.section('方法 1: 查询合约创建交易');

  const provider = new JsonRpcProvider(CONFIG.rpcUrl);

  logger.info('查询 Token 合约的创建交易...');

  try {
    // 获取合约代码
    const code = await provider.getCode(CONFIG.knownDOU.token);
    logger.data('Token 合约代码长度', code.length);

    if (code === '0x') {
      logger.warn('合约不存在或没有代码');
    } else {
      logger.success('合约存在');
    }

    // 尝试查询合约的部署交易
    // 注意: 这需要区块浏览器的 API 或者从创世块开始扫描
    logger.info('需要通过区块浏览器查找部署交易');
    logger.data(
      'Token 合约',
      `${CONFIG.explorerUrl}/address/${CONFIG.knownDOU.token}`,
    );
    logger.data(
      'Governance 合约',
      `${CONFIG.explorerUrl}/address/${CONFIG.knownDOU.governance}`,
    );
  } catch (error: any) {
    logger.warn('查询失败: ' + error.message);
  }

  logger.section('方法 2: 从 API 获取组织详情');

  try {
    const response = await fetch(
      'https://dou-testnet.ruleos.com/api/v1/organization/detail?code=Nova',
    );

    if (response.ok) {
      const data = await response.json();
      logger.success('获取组织详情成功');
      logger.data('数据', JSON.stringify(data, null, 2));

      // 查找可能的 Factory 地址
      if (data.factory || data.data?.factory) {
        logger.success('找到 Factory 地址!');
        logger.data('Factory', data.factory || data.data.factory);
      }
    } else {
      logger.warn(`API 失败: ${response.status}`);
    }
  } catch (error: any) {
    logger.warn('查询失败: ' + error.message);
  }

  logger.section('方法 3: 查看前端 JavaScript');

  logger.info('Factory 地址可能硬编码在前端代码中');
  logger.data('步骤1', '访问 https://dou-testnet.ruleos.com/deploy');
  logger.data('步骤2', '打开开发者工具 -> Sources');
  logger.data('步骤3', '搜索 "factory" 或 "0x" (合约地址)');
  logger.data('步骤4', '查找 DOU 创建相关的合约调用');

  logger.section('方法 4: 分析现有创建交易');

  logger.info('在区块浏览器中搜索最近的 DOU 创建');
  logger.data('浏览器', CONFIG.explorerUrl);
  logger.data('搜索', '合约创建交易 (Contract Creation)');
  logger.data('筛选', '最近的交易，查找部署了多个合约的交易');

  logger.section('方法 5: 尝试常见的 Factory 模式');

  logger.info('DOU 可能使用以下合约模式之一:');
  logger.data('1', 'Factory 合约 - 创建新的 DOU 实例');
  logger.data('2', 'Clone Factory - 使用 EIP-1167 最小代理');
  logger.data('3', 'Deployer 合约 - 批量部署多个合约');

  logger.info('需要查找的信息:');
  logger.data('- Factory 地址', '创建 DOU 的工厂合约');
  logger.data('- Factory ABI', '工厂合约的接口定义');
  logger.data('- 创建方法', '例如 createDOU(name, symbol)');
  logger.data('- 创建费用', '可能需要支付创建费用');

  logger.section('📋 推荐方案');

  logger.info('由于 API 端点都返回 500 错误，建议:');
  logger.data(
    '方案 A',
    '在浏览器中手动创建一个 DOU，记录完整的交易过程',
  );
  logger.data('方案 B', '在区块浏览器中找到最近的 DOU 创建交易，分析交易数据');
  logger.data('方案 C', '联系 RuleOS 团队获取 Factory 合约地址和文档');

  logger.section('💡 临时替代方案');

  logger.info('如果只是测试 DOU 功能，可以:');
  logger.data('1', '使用现有的 DOU (Nova) 进行测试');
  logger.data('2', '测试 Token 购买、Quest、Governance 等功能');
  logger.data('3', '这些功能已经在之前的测试中验证过');

  logger.data('', '');
  logger.info('已有的成功测试:');
  logger.data('✅ Token 查询', '可以查询 DOU Token 信息');
  logger.data('✅ Governance', '可以创建提案');
  logger.data('✅ 交易广播', '可以发送链上交易');
  logger.data('⚠️ Quest', '参数错误，需要调试');
  logger.data('⚠️ Voting', '需要提案 ID');
}

async function main() {
  logger.section('🔍 查找 DOU Factory 合约');

  await findFactoryContract();

  logger.section('✨ 分析完成');
}

main().catch(console.error);
