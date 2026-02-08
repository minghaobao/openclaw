#!/usr/bin/env node
import { Wallet } from 'ethers';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * 创建新的 EVM 钱包
 */
function createWallet() {
  console.log('🔐 正在生成新的 EVM 钱包...\n');

  // 生成随机钱包
  const wallet = Wallet.createRandom();

  console.log('✅ 钱包生成成功!\n');
  console.log('📋 钱包信息:');
  console.log('━'.repeat(80));
  console.log(`地址 (Address):     ${wallet.address}`);
  console.log(`私钥 (Private Key): ${wallet.privateKey}`);
  console.log(`助记词 (Mnemonic):   ${wallet.mnemonic?.phrase}`);
  console.log('━'.repeat(80));

  // 保存到文件
  const walletInfo = {
    address: wallet.address,
    privateKey: wallet.privateKey,
    mnemonic: wallet.mnemonic?.phrase,
    chainId: 801, // RuleOS Testnet
    rpcUrl: 'https://rpc-testnet.ruleos.com',
    faucetUrl: 'https://testnet-faucet.ruleos.com/',
    explorerUrl: 'https://testnet-scan.ruleos.com',
  };

  const outputPath = join(process.cwd(), '.wallet.json');
  writeFileSync(outputPath, JSON.stringify(walletInfo, null, 2));

  console.log(`\n💾 钱包信息已保存到: ${outputPath}`);
  console.log('\n⚠️  警告: 请妥善保管私钥和助记词!');
  console.log('⚠️  警告: 不要将 .wallet.json 提交到 git!');

  console.log('\n📡 RuleOS Testnet 配置:');
  console.log(`Chain ID: ${walletInfo.chainId}`);
  console.log(`RPC URL:  ${walletInfo.rpcUrl}`);
  console.log(`Faucet:   ${walletInfo.faucetUrl}`);
  console.log(`Explorer: ${walletInfo.explorerUrl}`);

  console.log('\n🚰 下一步: 访问水龙头获取测试 token');
  console.log(`   地址: ${walletInfo.faucetUrl}`);
  console.log(`   粘贴你的钱包地址: ${wallet.address}`);

  return walletInfo;
}

// 运行
createWallet();
