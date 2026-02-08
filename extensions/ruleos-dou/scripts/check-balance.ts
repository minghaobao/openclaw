#!/usr/bin/env node
import { JsonRpcProvider, formatEther } from 'ethers';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * 查询钱包余额
 */
async function checkBalance() {
  try {
    // 读取钱包信息
    const walletPath = join(process.cwd(), '.wallet.json');
    const walletInfo = JSON.parse(readFileSync(walletPath, 'utf-8'));

    console.log('💰 正在查询钱包余额...\n');
    console.log('📋 钱包信息:');
    console.log('━'.repeat(80));
    console.log(`地址: ${walletInfo.address}`);
    console.log(`RPC:  ${walletInfo.rpcUrl}`);
    console.log('━'.repeat(80));

    // 连接到 RPC
    const provider = new JsonRpcProvider(walletInfo.rpcUrl);

    // 查询 ETH 余额
    console.log('\n⏳ 查询 ETH 余额...');
    const balance = await provider.getBalance(walletInfo.address);
    const ethBalance = formatEther(balance);

    console.log('\n✅ 余额查询成功!\n');
    console.log('💎 ETH 余额:');
    console.log(`   ${ethBalance} ETH`);
    console.log(`   (${balance.toString()} Wei)`);

    // 查询网络信息
    const network = await provider.getNetwork();
    console.log('\n🌐 网络信息:');
    console.log(`   Chain ID: ${network.chainId}`);
    console.log(`   Name: ${network.name}`);

    // 查询区块高度
    const blockNumber = await provider.getBlockNumber();
    console.log(`   Block Height: ${blockNumber}`);

    console.log('\n━'.repeat(80));
    console.log(`🔍 浏览器: ${walletInfo.explorerUrl}/address/${walletInfo.address}`);

    return {
      address: walletInfo.address,
      ethBalance,
      balance: balance.toString(),
      chainId: network.chainId.toString(),
      blockNumber,
    };
  } catch (error) {
    console.error('❌ 查询失败:', error);
    throw error;
  }
}

// 运行
checkBalance();
