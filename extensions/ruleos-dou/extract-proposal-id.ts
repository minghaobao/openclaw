#!/usr/bin/env node
/**
 * 从提案创建交易中提取提案 ID
 */

import { JsonRpcProvider, keccak256, toUtf8Bytes } from 'ethers';

const txHash = '0x1adc9717d663957816a22e3ede652ab812809ac0aeb493a8f7971cf1168da196';
const rpcUrl = 'https://rpc-testnet.ruleos.com';

// ProposalCreated 事件签名
// event ProposalCreated(uint256 proposalId, address proposer, ...)
const PROPOSAL_CREATED_TOPIC = keccak256(
  toUtf8Bytes(
    'ProposalCreated(uint256,address,address[],uint256[],string[],bytes[],uint256,uint256,string)',
  ),
);

async function main() {
  console.log('查询提案创建交易...\n');
  console.log('交易哈希:', txHash);
  console.log('事件签名:', PROPOSAL_CREATED_TOPIC);
  console.log('\n' + '='.repeat(80));

  const provider = new JsonRpcProvider(rpcUrl);

  // 获取交易收据
  const receipt = await provider.getTransactionReceipt(txHash);

  if (!receipt) {
    console.log('\n❌ 交易不存在或未确认');
    return;
  }

  console.log('\n📋 交易收据:');
  console.log(`   状态: ${receipt.status === 1 ? '成功' : '失败'}`);
  console.log(`   Gas 消耗: ${receipt.gasUsed.toString()}`);
  console.log(`   区块号: ${receipt.blockNumber}`);
  console.log(`   事件数量: ${receipt.logs.length}`);

  // 查找 ProposalCreated 事件
  console.log('\n🔍 查找 ProposalCreated 事件...\n');

  for (const log of receipt.logs) {
    console.log('事件:');
    console.log(`   地址: ${log.address}`);
    console.log(`   Topics[0]: ${log.topics[0]}`);

    if (log.topics[0] === PROPOSAL_CREATED_TOPIC) {
      console.log('\n✅ 找到 ProposalCreated 事件!');

      // 提案 ID 是第一个 topic (indexed 参数)
      const proposalId = log.topics[1];
      console.log(`\n📝 提案 ID (hex): ${proposalId}`);
      console.log(`📝 提案 ID (dec): ${BigInt(proposalId).toString()}`);

      return proposalId;
    }
  }

  console.log('\n⚠️  未找到 ProposalCreated 事件');
  console.log('所有事件 topics:');
  receipt.logs.forEach((log, i) => {
    console.log(`  ${i + 1}. ${log.topics[0]}`);
  });
}

main().catch(console.error);
