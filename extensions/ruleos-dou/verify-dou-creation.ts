#!/usr/bin/env node
/**
 * 验证 DOU 创建结果
 */

import { JsonRpcProvider, Interface } from 'ethers';

const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  createTxHash: '0x59e16be04e31f2fc8943f312687d71e79ba8066a5c834d0ea4e17f7ee4ef053c',
  tokenAddress: '0x188D30bc7dd0af1D222f9341fd7247aFF3D4d706',
};

// 常见的事件签名
const EVENTS = new Interface([
  'event Transfer(address indexed from, address indexed to, uint256 value)',
  'event Approval(address indexed owner, address indexed spender, uint256 value)',
  'event PairCreated(address indexed token0, address indexed token1, address pair, uint256)',
  'event FairLaunchCreated(address indexed token, address indexed creator, address fairLaunch)',
]);

async function verifyCreation() {
  console.log('验证 DOU 创建交易:', CONFIG.createTxHash);

  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const receipt = await provider.getTransactionReceipt(CONFIG.createTxHash);

  if (!receipt) {
    console.log('❌ 无法获取交易回执');
    return;
  }

  console.log('\n交易状态:', receipt.status === 1 ? '✅ 成功' : '❌ 失败');
  console.log('Gas 消耗:', receipt.gasUsed.toString());
  console.log('区块号:', receipt.blockNumber);

  console.log('\n分析事件日志...');

  const contracts = new Set<string>();

  for (let i = 0; i < receipt.logs.length; i++) {
    const log = receipt.logs[i];
    contracts.add(log.address);

    console.log(`\n事件 [${i + 1}]:`);
    console.log('  合约:', log.address);
    console.log('  Topics:', log.topics.length);

    // 尝试解析已知事件
    try {
      const parsed = EVENTS.parseLog({
        topics: log.topics as string[],
        data: log.data,
      });

      if (parsed) {
        console.log('  类型:', parsed.name);
        if (parsed.name === 'Transfer') {
          console.log('  From:', parsed.args[0]);
          console.log('  To:', parsed.args[1]);
          console.log('  Amount:', parsed.args[2].toString());
        } else if (parsed.name === 'PairCreated') {
          console.log('  Token0:', parsed.args[0]);
          console.log('  Token1:', parsed.args[1]);
          console.log('  Pair:', parsed.args[2]);
        }
      }
    } catch (e) {
      // 未知事件
      console.log('  类型: 未知');
      if (log.topics.length > 0) {
        console.log('  Signature:', log.topics[0]);
      }
    }
  }

  console.log('\n涉及的合约地址:');
  contracts.forEach((addr) => {
    console.log('  -', addr);
    if (addr.toLowerCase() === CONFIG.tokenAddress.toLowerCase()) {
      console.log('    (Token 合约)');
    }
  });

  // 检查是否有新合约部署(可能是 FairLaunch 合约)
  const potentialContracts = Array.from(contracts).filter(
    (addr) => addr.toLowerCase() !== CONFIG.tokenAddress.toLowerCase()
  );

  if (potentialContracts.length > 0) {
    console.log('\n可能的 DOU/FairLaunch 合约:');
    potentialContracts.forEach((addr) => {
      console.log('  -', addr);
      console.log('    查看:', `https://testnet-scan.ruleos.com/address/${addr}`);
    });
  }

  console.log('\n✅ 验证完成');
  console.log('Token 地址:', CONFIG.tokenAddress);
  console.log('浏览器链接:', `https://testnet-scan.ruleos.com/tx/${CONFIG.createTxHash}`);
  console.log('\n等待几分钟后,访问以下链接查看 DOU:');
  console.log('https://dou-testnet.ruleos.com');
}

verifyCreation().catch(console.error);
