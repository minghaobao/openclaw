#!/usr/bin/env node
/**
 * 通过 RPC 查询地址的详细信息和交易历史
 */

import { JsonRpcProvider } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
};

async function main() {
  const wallet = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const address = wallet.address;

  console.log('查询地址:', address);
  console.log('RPC:', CONFIG.rpcUrl);
  console.log('\n' + '='.repeat(80));

  const provider = new JsonRpcProvider(CONFIG.rpcUrl);

  // 获取网络信息
  const network = await provider.getNetwork();
  console.log('\n📡 网络信息:');
  console.log(`   Chain ID: ${network.chainId}`);
  console.log(`   区块高度: ${await provider.getBlockNumber()}`);

  // 获取余额
  const balance = await provider.getBalance(address);
  console.log(`\n💰 余额:`);
  console.log(`   ${Number(balance) / 1e18} ETH`);
  console.log(`   ${balance.toString()} Wei`);

  // 获取交易计数
  const txCount = await provider.getTransactionCount(address);
  console.log(`\n📝 交易计数: ${txCount}`);

  // 尝试获取最近的区块来查看是否有涉及此地址的交易
  console.log(`\n🔍 检查最近 10 个区块...`);
  const currentBlock = await provider.getBlockNumber();

  for (let i = 0; i < 10; i++) {
    const blockNumber = currentBlock - i;
    const block = await provider.getBlock(blockNumber, true);

    if (block && block.transactions) {
      for (const tx of block.transactions) {
        if (typeof tx === 'object' && (tx.to === address || tx.from === address)) {
          console.log(`\n✅ 找到交易!`);
          console.log(`   区块: ${blockNumber}`);
          console.log(`   交易哈希: ${tx.hash}`);
          console.log(`   从: ${tx.from}`);
          console.log(`   到: ${tx.to}`);
          console.log(`   金额: ${Number(tx.value || 0) / 1e18} ETH`);
        }
      }
    }
  }

  console.log('\n' + '='.repeat(80));
  console.log('\n💡 区块浏览器:');
  console.log(`   https://testnet-scan.ruleos.com/address/${address}`);
}

main().catch(console.error);
