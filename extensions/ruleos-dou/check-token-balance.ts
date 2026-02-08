#!/usr/bin/env node
/**
 * 检查 Token 余额
 */

import { Contract, JsonRpcProvider } from 'ethers';
import { readFileSync } from 'fs';
import { ERC20_ABI } from './src/contracts/abis.js';

const tokenAddress = '0xaEa5b19cF31a5C263e30E8413517af369eF610a7'; // Doge
const wallet = JSON.parse(readFileSync('.test-wallet.json', 'utf-8'));
const address = wallet.address;
const rpcUrl = 'https://rpc-testnet.ruleos.com';

async function main() {
  console.log('Token 地址:', tokenAddress);
  console.log('钱包地址:', address);
  console.log('\n' + '='.repeat(80));

  const provider = new JsonRpcProvider(rpcUrl);
  const tokenContract = new Contract(tokenAddress, ERC20_ABI, provider);

  // 获取 Token 信息
  const [name, symbol, decimals, totalSupply] = await Promise.all([
    tokenContract.name(),
    tokenContract.symbol(),
    tokenContract.decimals(),
    tokenContract.totalSupply(),
  ]);

  console.log('\n📋 Token 信息:');
  console.log(`   名称: ${name}`);
  console.log(`   符号: ${symbol}`);
  console.log(`   精度: ${decimals}`);
  console.log(`   总供应: ${totalSupply.toString()}`);

  // 获取余额
  const balance = await tokenContract.balanceOf(address);

  console.log('\n💰 余额:');
  console.log(`   原始: ${balance.toString()}`);
  console.log(`   格式化: ${Number(balance) / 10 ** Number(decimals)}`);

  console.log('\n' + '='.repeat(80));
}

main().catch(console.error);
