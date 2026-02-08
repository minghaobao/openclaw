#!/usr/bin/env node
/**
 * 检查交易详情
 */

import { JsonRpcProvider } from 'ethers';

const txHash = '0x19f242a108342121fe840aebd07a967e28194468428884071b4b130df000ca2c';
const rpcUrl = 'https://rpc-testnet.ruleos.com';

async function main() {
  const provider = new JsonRpcProvider(rpcUrl);

  console.log('查询交易:', txHash);
  console.log('\n' + '='.repeat(80));

  // 获取交易
  const tx = await provider.getTransaction(txHash);
  console.log('\n📝 交易信息:');
  console.log(JSON.stringify(tx, (_, v) => (typeof v === 'bigint' ? v.toString() : v), 2));

  // 获取交易收据
  const receipt = await provider.getTransactionReceipt(txHash);
  console.log('\n📋 交易收据:');
  console.log(JSON.stringify(receipt, (_, v) => (typeof v === 'bigint' ? v.toString() : v), 2));

  console.log('\n' + '='.repeat(80));
  console.log('\n✅ 交易状态:', receipt?.status === 1 ? '成功' : '失败');
  console.log('Gas 使用:', receipt?.gasUsed.toString());
  console.log('区块号:', receipt?.blockNumber);
}

main().catch(console.error);
