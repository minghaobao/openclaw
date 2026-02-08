#!/usr/bin/env node
/**
 * RuleOS DOU 水龙头获取工具
 *
 * 帮助从测试网水龙头获取 ETH
 */

import { JsonRpcProvider, formatEther, parseEther } from 'ethers';
import { readFileSync, existsSync } from 'fs';

const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  faucetUrls: [
    'https://dou-testnet.ruleos.com/faucet',
    'https://faucet.ruleos.com',
  ],
};

async function main() {
  console.log(`
╔════════════════════════════════════════════════════════════════════════╗
║                   RuleOS DOU 水龙头获取工具                              ║
╚════════════════════════════════════════════════════════════════════════╝
  `);

  // 获取钱包地址
  let address: string;

  if (process.argv[2]) {
    // 从命令行参数获取
    address = process.argv[2];
    console.log(`\n📍 使用指定地址: ${address}`);
  } else if (existsSync(CONFIG.walletFile)) {
    // 从保存的钱包获取
    const wallet = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
    address = wallet.address;
    console.log(`\n📍 使用保存的钱包: ${address}`);
  } else {
    console.log(`
❌ 未找到钱包地址

使用方法:
  1. 指定地址: pnpm exec tsx get-faucet.ts 0x1234...
  2. 或先运行: pnpm exec tsx test-full-flow.ts 生成钱包
    `);
    process.exit(1);
  }

  // 查询当前余额
  console.log('\n⏳ 正在查询余额...');
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const balance = await provider.getBalance(address);
  console.log(`✅ 当前余额: ${formatEther(balance)} ETH`);

  // 检查是否需要水龙头
  const minBalance = parseEther('0.1');
  if (balance >= minBalance) {
    console.log('✅ 余额充足,无需从水龙头获取\n');
    return;
  }

  // 显示水龙头信息
  console.log('\n╔════════════════════════════════════════════════════════════════════════╗');
  console.log('║                  请按以下步骤从水龙头获取测试 ETH                        ║');
  console.log('╚════════════════════════════════════════════════════════════════════════╝\n');

  console.log('📋 步骤 1: 访问水龙头网页\n');
  console.log('   可用的水龙头地址:');
  CONFIG.faucetUrls.forEach((url, index) => {
    console.log(`   ${index + 1}. ${url}`);
  });

  console.log('\n📋 步骤 2: 输入钱包地址\n');
  console.log(`   ${address}\n`);

  console.log('📋 步骤 3: 点击领取按钮\n');

  console.log('📋 步骤 4: 等待交易确认 (约 10-30 秒)\n');

  console.log('━'.repeat(80));
  console.log('\n💡 提示:');
  console.log('   - 每个地址通常每 24 小时可领取一次');
  console.log('   - 每次领取约 0.5-1 ETH');
  console.log('   - 如果水龙头无法使用,可以尝试其他水龙头地址');
  console.log('   - 或联系项目方获取测试 ETH\n');

  console.log('━'.repeat(80));
  console.log('\n按 Ctrl+C 退出,或按 Enter 重新检查余额...\n');

  // 等待用户输入
  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.on('data', async () => {
    console.log('\n⏳ 正在重新查询余额...');
    const newBalance = await provider.getBalance(address);
    console.log(`✅ 当前余额: ${formatEther(newBalance)} ETH`);

    if (newBalance > balance) {
      const received = newBalance - balance;
      console.log(`🎉 成功获得 ${formatEther(received)} ETH!\n`);

      if (newBalance >= minBalance) {
        console.log('✅ 余额充足,可以开始测试了!');
        console.log('\n运行测试: pnpm exec tsx test-full-flow.ts\n');
        process.exit(0);
      }
    } else {
      console.log('⚠️  余额未变化,请确认水龙头交易是否成功\n');
    }

    console.log('按 Ctrl+C 退出,或按 Enter 继续检查...\n');
  });
}

main().catch((error) => {
  console.error('错误:', error);
  process.exit(1);
});
