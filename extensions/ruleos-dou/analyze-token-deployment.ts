#!/usr/bin/env node
/**
 * 分析 Token 部署交易,找出初始供应量去向
 */

import { JsonRpcProvider, Interface } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  // 最近部署的 Token
  tokenAddress: '0x9126167CB6BFD59a944Ae879D63fE0989f69388B',
  deployTxHash: '0x99b75304ab973b57bd7c1ff42c64682ec4bc9daaec2206ed82aaa204c91fa38d',
};

const ERC20_EVENTS = new Interface([
  'event Transfer(address indexed from, address indexed to, uint256 value)',
  'event Approval(address indexed owner, address indexed spender, uint256 value)',
]);

async function analyzeDeployment() {
  console.log('分析 Token 部署交易:', CONFIG.deployTxHash);

  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));

  console.log('\n我们的钱包:', walletData.address);

  const receipt = await provider.getTransactionReceipt(CONFIG.deployTxHash);

  if (!receipt) {
    console.log('❌ 无法获取交易回执');
    return;
  }

  console.log('\n交易信息:');
  console.log('  状态:', receipt.status === 1 ? '✅ 成功' : '❌ 失败');
  console.log('  合约地址:', receipt.contractAddress);
  console.log('  Gas 消耗:', receipt.gasUsed.toString());
  console.log('  事件数量:', receipt.logs.length);

  console.log('\n分析事件日志...');

  let foundTransfer = false;

  for (let i = 0; i < receipt.logs.length; i++) {
    const log = receipt.logs[i];

    try {
      const parsed = ERC20_EVENTS.parseLog({
        topics: log.topics as string[],
        data: log.data,
      });

      if (parsed?.name === 'Transfer') {
        foundTransfer = true;
        console.log(`\n✅ 找到 Transfer 事件 [${i}]:`);
        console.log('  From:', parsed.args[0]);
        console.log('  To:', parsed.args[1]);
        console.log('  Amount:', parsed.args[2].toString());

        const amount = BigInt(parsed.args[2]);
        const decimals = 18n;
        const humanAmount = Number(amount) / Number(10n ** decimals);
        console.log('  金额 (人类可读):', humanAmount.toLocaleString());

        if (parsed.args[1].toLowerCase() === walletData.address.toLowerCase()) {
          console.log('  ✅ 这笔转账的接收方是我们的钱包!');
        } else {
          console.log('  ⚠️  接收方不是我们的钱包');
          console.log('  我们的地址:', walletData.address);
        }
      }
    } catch (e) {
      // 不是 ERC20 事件,跳过
    }
  }

  if (!foundTransfer) {
    console.log('\n❌ 没有找到 Transfer 事件');
    console.log('   这意味着 Token 部署时没有铸造任何 Token');
    console.log('   可能需要单独调用 mint 函数');
  }

  // 检查原始交易数据
  console.log('\n分析部署字节码...');
  const deployBytecode = readFileSync('tx-data-Token-Deploy.txt', 'utf-8').trim();

  console.log('字节码长度:', deployBytecode.length);
  console.log('前100字符:', deployBytecode.substring(0, 100));

  // 检查是否包含构造函数参数
  if (deployBytecode.length > 10000) {
    console.log('\n字节码较长,可能包含构造函数参数');
    const lastPart = deployBytecode.substring(deployBytecode.length - 200);
    console.log('最后200字符:', lastPart);
  }
}

analyzeDeployment().catch(console.error);
