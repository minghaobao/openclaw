#!/usr/bin/env node
/**
 * DOU 项目创建测试
 *
 * 使用 Playwright 自动化部署页面流程:
 * 1. 打开部署页面
 * 2. 注入测试钱包
 * 3. 填写 Token 信息
 * 4. 点击创建按钮
 * 5. 监控网络请求
 * 6. 捕获合约地址
 */

import { chromium, type Browser, type Page } from 'playwright';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { Wallet } from 'ethers';

// 配置
const CONFIG = {
  deployUrl: 'https://dou-testnet.ruleos.com/deploy',
  walletFile: '.test-wallet.json',
  chainId: 801,
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  outputFile: 'deploy-test-result.json',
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

// 测试结果
interface DeployResult {
  success: boolean;
  tokenName: string;
  tokenSymbol: string;
  network: string;
  transactions: Array<{
    type: string;
    hash?: string;
    status?: string;
  }>;
  contracts?: {
    token?: string;
    governance?: string;
    quest?: string;
    vote?: string;
    committee?: string;
    timeLock?: string;
    vault?: string;
  };
  errors: string[];
  networkRequests: Array<{
    url: string;
    method: string;
    status: number;
    response?: any;
  }>;
}

/**
 * 加载或创建测试钱包
 */
function loadWallet(): { address: string; privateKey: string } {
  if (existsSync(CONFIG.walletFile)) {
    logger.info('加载现有钱包');
    const data = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
    logger.data('地址', data.address);
    return data;
  }

  logger.info('创建新钱包');
  const wallet = Wallet.createRandom();
  const data = {
    address: wallet.address,
    privateKey: wallet.privateKey,
    mnemonic: wallet.mnemonic?.phrase,
  };

  writeFileSync(CONFIG.walletFile, JSON.stringify(data, null, 2));
  logger.success('钱包已保存');
  logger.data('地址', wallet.address);

  return data;
}

/**
 * 注入钱包到页面
 */
async function injectWallet(page: Page, privateKey: string) {
  logger.info('注入测试钱包到页面');

  // 注入 ethers.js 和钱包
  await page.addInitScript(
    ({ pk, rpc, chainId }) => {
      // 在页面中添加一个标志，表示钱包已经连接
      (window as any).__TEST_WALLET_INJECTED__ = true;
      (window as any).__TEST_PRIVATE_KEY__ = pk;
      (window as any).__TEST_RPC_URL__ = rpc;
      (window as any).__TEST_CHAIN_ID__ = chainId;

      // 尝试 hook window.ethereum
      const originalEthereum = (window as any).ethereum;

      (window as any).ethereum = new Proxy(originalEthereum || {}, {
        get(target, prop) {
          console.log('[Wallet Inject] ethereum.' + String(prop) + ' accessed');

          // 模拟已连接的钱包
          if (prop === 'isConnected') {
            return () => true;
          }

          if (prop === 'request') {
            return async (args: any) => {
              console.log('[Wallet Inject] ethereum.request:', args);

              // 模拟各种 RPC 方法
              if (args.method === 'eth_requestAccounts') {
                // 返回测试钱包地址
                const { Wallet } = require('ethers');
                const wallet = new Wallet(pk);
                return [wallet.address];
              }

              if (args.method === 'eth_accounts') {
                const { Wallet } = require('ethers');
                const wallet = new Wallet(pk);
                return [wallet.address];
              }

              if (args.method === 'eth_chainId') {
                return '0x' + chainId.toString(16);
              }

              // 其他方法转发到原始 provider
              if (target && target.request) {
                return target.request(args);
              }

              throw new Error('Unsupported method: ' + args.method);
            };
          }

          return target?.[prop];
        },
      });

      console.log('[Wallet Inject] Wallet injection complete');
    },
    {
      pk: privateKey,
      rpc: CONFIG.rpcUrl,
      chainId: CONFIG.chainId,
    },
  );
}

/**
 * 测试 DOU 创建流程
 */
async function testDeployFlow(): Promise<DeployResult> {
  const result: DeployResult = {
    success: false,
    tokenName: 'TEST-DOU-' + Date.now(),
    tokenSymbol: 'TEST',
    network: 'RuleOS Testnet (801)',
    transactions: [],
    errors: [],
    networkRequests: [],
  };

  let browser: Browser | null = null;
  let page: Page | null = null;

  try {
    logger.section('第一步: 准备测试环境');

    // 加载钱包
    const wallet = loadWallet();
    result.success = true;

    logger.section('第二步: 启动浏览器');

    browser = await chromium.launch({
      headless: false, // 显示浏览器便于调试
    });

    page = await browser.newPage();

    // 监控网络请求
    page.on('request', (request) => {
      const url = request.url();
      if (
        url.includes('dou-testnet.ruleos.com') ||
        url.includes('rpc-testnet.ruleos.com')
      ) {
        logger.data('请求', `${request.method()} ${url}`);
      }
    });

    page.on('response', async (response) => {
      const url = response.url();
      if (
        url.includes('dou-testnet.ruleos.com') ||
        url.includes('rpc-testnet.ruleos.com')
      ) {
        logger.data('响应', `${response.status()} ${url}`);

        // 捕获 API 响应
        if (
          url.includes('/api/') ||
          url.includes('/launch-api/')
        ) {
          try {
            const data = await response.json();
            result.networkRequests.push({
              url,
              method: response.request().method(),
              status: response.status(),
              response: data,
            });

            // 检查是否包含合约地址
            if (data.data?.contracts || data.contracts) {
              result.contracts = data.data?.contracts || data.contracts;
              logger.success('捕获到合约地址!');
              logger.data('合约', JSON.stringify(result.contracts, null, 2));
            }
          } catch (e) {
            // 不是 JSON 响应，忽略
          }
        }
      }
    });

    // 注入钱包
    await injectWallet(page, wallet.privateKey);

    logger.section('第三步: 打开部署页面');

    await page.goto(CONFIG.deployUrl, { waitUntil: 'networkidle' });
    logger.success('页面已加载');

    // 截图
    await page.screenshot({ path: 'deploy-page-initial.png' });
    logger.info('初始截图已保存: deploy-page-initial.png');

    logger.section('第四步: 填写表单');

    // 等待表单出现
    await page.waitForSelector('input[placeholder*="Token"]', {
      timeout: 10000,
    });

    // 填写 Token 名称
    const tokenNameInput = page.locator('input[placeholder*="Token"]').first();
    await tokenNameInput.fill(result.tokenName);
    logger.success(`已填写 Token 名称: ${result.tokenName}`);

    // 截图
    await page.screenshot({ path: 'deploy-page-filled.png' });
    logger.info('填写后截图已保存: deploy-page-filled.png');

    logger.section('第五步: 尝试点击创建按钮');

    // 查找"Just Click"按钮
    const createButton = page.locator('text="Just Click"').first();

    if (await createButton.count() > 0) {
      logger.info('找到创建按钮，准备点击');

      // 等待一秒，确保页面稳定
      await page.waitForTimeout(1000);

      // 点击按钮
      await createButton.click();
      logger.success('已点击创建按钮');

      // 等待响应
      logger.info('等待创建响应 (最多 30 秒)...');
      await page.waitForTimeout(30000);

      // 截图
      await page.screenshot({ path: 'deploy-page-after-click.png' });
      logger.info('点击后截图已保存: deploy-page-after-click.png');
    } else {
      logger.warn('未找到创建按钮');
      result.errors.push('未找到"Just Click"按钮');
    }

    logger.section('第六步: 分析结果');

    if (result.contracts) {
      logger.success('✅ 部署成功!');
      logger.data('Token 合约', result.contracts.token || 'N/A');
      logger.data('Governance 合约', result.contracts.governance || 'N/A');
      logger.data('Quest 合约', result.contracts.quest || 'N/A');
      result.success = true;
    } else {
      logger.warn('⚠️  未捕获到合约地址');
      logger.info('可能需要连接真实钱包或等待更长时间');
      result.success = false;
    }
  } catch (error: any) {
    logger.error('测试失败: ' + error.message);
    result.errors.push(error.message);
    result.success = false;

    // 错误截图
    if (page) {
      await page.screenshot({ path: 'deploy-page-error.png' });
      logger.info('错误截图已保存: deploy-page-error.png');
    }
  } finally {
    // 保存结果
    logger.section('第七步: 保存测试结果');

    writeFileSync(CONFIG.outputFile, JSON.stringify(result, null, 2));
    logger.success(`结果已保存到: ${CONFIG.outputFile}`);

    // 等待一会儿，便于查看
    if (page) {
      logger.info('浏览器将在 5 秒后关闭...');
      await page.waitForTimeout(5000);
    }

    // 关闭浏览器
    if (browser) {
      await browser.close();
      logger.info('浏览器已关闭');
    }
  }

  return result;
}

/**
 * 主函数
 */
async function main() {
  logger.section('🚀 DOU 项目创建测试');
  logger.info('目标: 测试通过部署页面创建新的 DOU 组织');

  const result = await testDeployFlow();

  logger.section('📊 最终报告');
  logger.data('测试状态', result.success ? '✅ 成功' : '❌ 失败');
  logger.data('Token 名称', result.tokenName);
  logger.data('网络请求数', result.networkRequests.length);
  logger.data('错误数', result.errors.length);

  if (result.contracts) {
    logger.data('合约部署', '✅ 已完成');
  } else {
    logger.data('合约部署', '⚠️  未完成');
  }

  if (result.errors.length > 0) {
    logger.section('⚠️  错误列表');
    result.errors.forEach((error, i) => {
      logger.error(`${i + 1}. ${error}`);
    });
  }

  logger.section('✨ 测试完成');

  process.exit(result.success ? 0 : 1);
}

main().catch((error) => {
  console.error('致命错误:', error);
  process.exit(1);
});
