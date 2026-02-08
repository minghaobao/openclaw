#!/usr/bin/env node
/**
 * 查看最新提案交易的详细信息
 */

import { JsonRpcProvider, Contract } from 'ethers';
import { DOU_GOVERNANCE_ABI } from './src/contracts/abis.js';

const txHash = '0x1adc9717d663957816a22e3ede652ab812809ac0aeb493a8f7971cf1168da196';
const governanceAddress = '0x2d5d986edc1ee70ea49e28e40cea9151ac3ef572';
const rpcUrl = 'https://rpc-testnet.ruleos.com';

async function main() {
  const provider = new JsonRpcProvider(rpcUrl);

  console.log('交易哈希:', txHash);
  console.log('Governance:', governanceAddress);
  console.log('\n' + '='.repeat(80));

  // 获取交易
  const tx = await provider.getTransaction(txHash);
  console.log('\n📝 交易信息:');
  console.log(`   From: ${tx?.from}`);
  console.log(`   To: ${tx?.to}`);
  console.log(`   Value: ${tx?.value.toString()} Wei`);
  console.log(`   Data: ${tx?.data.substring(0, 66)}...`);

  // 获取交易收据
  const receipt = await provider.getTransactionReceipt(txHash);
  console.log('\n📋 交易收据:');
  console.log(`   状态: ${receipt?.status === 1 ? '✅ 成功' : '❌ 失败'}`);
  console.log(`   Gas 消耗: ${receipt?.gasUsed.toString()}`);
  console.log(`   区块号: ${receipt?.blockNumber}`);
  console.log(`   日志数量: ${receipt?.logs.length}`);

  if (receipt && receipt.logs.length > 0) {
    console.log('\n📊 所有事件日志:');
    receipt.logs.forEach((log, i) => {
      console.log(`\n   日志 ${i + 1}:`);
      console.log(`      地址: ${log.address}`);
      console.log(`      Topics数量: ${log.topics.length}`);
      log.topics.forEach((topic, j) => {
        console.log(`      Topic[${j}]: ${topic}`);
      });
      console.log(`      Data: ${log.data.substring(0, 66)}...`);
    });
  }

  // 尝试查询提案数量
  console.log('\n' + '='.repeat(80));
  console.log('\n🔍 查询 Governance 合约状态...\n');

  const governance = new Contract(governanceAddress, DOU_GOVERNANCE_ABI, provider);

  try {
    // 尝试调用一些常见的 getter 方法
    const methods = [
      'proposalCount',
      'proposalThreshold',
      'quorum',
      'votingDelay',
      'votingPeriod',
    ];

    for (const method of methods) {
      try {
        const result = await governance[method]();
        console.log(`   ${method}: ${result.toString()}`);
      } catch (e) {
        // 方法可能不存在
      }
    }
  } catch (error: any) {
    console.log('   查询失败:', error.message);
  }

  console.log('\n' + '='.repeat(80));
}

main().catch(console.error);
