#!/usr/bin/env node
/**
 * 检查 Token 余额并修复参数
 */

import { Wallet, JsonRpcProvider, Contract, formatUnits, parseUnits } from 'ethers';
import { readFileSync } from 'fs';

const TOKEN_ADDRESS = '0x9126167CB6BFD59a944Ae879D63fE0989f69388B';
const WALLET_FILE = '.test-wallet.json';
const RPC_URL = 'https://rpc-testnet.ruleos.com';

const ERC20_ABI = [
  'function balanceOf(address) view returns (uint256)',
  'function totalSupply() view returns (uint256)',
  'function decimals() view returns (uint8)',
];

async function checkBalance() {
  const walletData = JSON.parse(readFileSync(WALLET_FILE, 'utf-8'));
  const provider = new JsonRpcProvider(RPC_URL);
  const token = new Contract(TOKEN_ADDRESS, ERC20_ABI, provider);

  console.log('钱包:', walletData.address);

  const balance = await token.balanceOf(walletData.address);
  const totalSupply = await token.totalSupply();
  const decimals = await token.decimals();

  console.log('\nToken 信息:');
  console.log('  地址:', TOKEN_ADDRESS);
  console.log('  总供应:', formatUnits(totalSupply, decimals));
  console.log('  Decimals:', decimals);

  console.log('\n我的 Token 余额:', formatUnits(balance, decimals));

  // 检查参数中需要的数量
  const requiredAmount = '0x000000000000000000000000000000000000000001f04ef12cb04cf158000000';
  const required = BigInt(requiredAmount);

  console.log('\n参数中需要的数量:', formatUnits(required, decimals));

  if (balance >= required) {
    console.log('✅ 余额充足');
  } else {
    console.log('❌ 余额不足!');
    console.log('   需要:', formatUnits(required, decimals));
    console.log('   拥有:', formatUnits(balance, decimals));
    console.log('   缺少:', formatUnits(required - balance, decimals));
  }

  // 分析参数
  console.log('\n从真实交易中解析参数...');
  const txData = readFileSync('tx-data-Create-FairLaunch.txt', 'utf-8').trim();
  const paramsHex = txData.substring(10);

  // 提取数值参数
  const extractBigInt = (hex: string, start: number) => {
    const param = hex.substring(start * 64, (start + 1) * 64);
    return BigInt('0x' + param);
  };

  console.log('\n参数数值:');
  for (let i = 0; i < 10; i++) {
    const value = extractBigInt(paramsHex, i);
    if (value > 0n && value < 10n ** 30n) {
      console.log(`  [${i}]: ${value.toString()} (${formatUnits(value, 18)} 按 18 decimals)`);
    }
  }
}

checkBalance().catch(console.error);
