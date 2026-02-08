#!/usr/bin/env node
/**
 * 检查 RPC chain ID
 */

import { JsonRpcProvider } from 'ethers';
import { readFileSync } from 'fs';

const RPC_URLS = [
  'https://rpc-testnet.ruleos.com',
  'https://dou-testnet.ruleos.com/rpc',
  'https://testnet-rpc.ruleos.com',
];

const wallet = JSON.parse(readFileSync('.test-wallet.json', 'utf-8'));
const address = wallet.address;

console.log('测试钱包地址:', address);
console.log('\n' + '='.repeat(80));

for (const rpcUrl of RPC_URLS) {
  console.log(`\n🔍 测试 RPC: ${rpcUrl}`);

  try {
    const provider = new JsonRpcProvider(rpcUrl);

    // 获取网络信息
    const network = await provider.getNetwork();
    console.log(`✅ Chain ID: ${network.chainId}`);
    console.log(`   Chain Name: ${network.name}`);

    // 获取余额
    const balance = await provider.getBalance(address);
    const ethBalance = Number(balance) / 1e18;
    console.log(`   余额: ${ethBalance} ETH`);

    // 获取区块高度
    const blockNumber = await provider.getBlockNumber();
    console.log(`   区块高度: ${blockNumber}`);

  } catch (error) {
    console.error(`❌ 连接失败:`, error.message);
  }

  console.log('='.repeat(80));
}
