#!/usr/bin/env node
/**
 * 从测试账户转账 1000 ETH 到目标地址
 */

import { Wallet, JsonRpcProvider, parseEther, formatEther } from 'ethers';

const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  chainId: 801,
  sourcePrivateKey: '0x1c9234d019d01e15b08a0b775c1cba74aa7e39ff8d50f91f4ac908d79f190955',
  sourceAddress: '0x66616cD3511C4e80f896EB8162dFbB3a2e958A65',
  targetAddress: '0x71f210316Ee54b99B75BC2B53562685a0c3C7f56',
  amount: 1000, // ETH
};

async function main() {
  try {
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║             开始转账 1000 ETH                              ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    // 1. 连接到网络
    console.log('📡 连接到 RuleOS 测试网络...');
    const provider = new JsonRpcProvider(CONFIG.rpcUrl);
    const wallet = new Wallet(CONFIG.sourcePrivateKey, provider);

    console.log(`✅ 连接成功`);
    console.log(`   RPC URL: ${CONFIG.rpcUrl}`);
    console.log(`   Chain ID: ${CONFIG.chainId}\n`);

    // 2. 检查账户信息
    console.log('📊 账户信息检查...');
    const balance = await provider.getBalance(wallet.address);
    const balanceEth = formatEther(balance);

    console.log(`   源账户: ${wallet.address}`);
    console.log(`   当前余额: ${balanceEth} ETH`);
    console.log(`   转账金额: ${CONFIG.amount} ETH`);
    console.log(`   目标账户: ${CONFIG.targetAddress}\n`);

    // 3. 检查余额是否充足
    const amountWei = parseEther(CONFIG.amount.toString());
    if (balance < amountWei) {
      throw new Error(
        `❌ 余额不足！需要 ${CONFIG.amount} ETH，当前只有 ${balanceEth} ETH`
      );
    }

    console.log('✅ 余额充足\n');

    // 4. 获取 gas 价格
    console.log('⛽ 获取 Gas 信息...');
    const feeData = await provider.getFeeData();
    const gasPrice = feeData.gasPrice;
    const estimatedGas = BigInt(21000); // 标准转账的 gas 消耗

    if (!gasPrice) {
      throw new Error('无法获取 Gas 价格');
    }

    const gasCost = gasPrice * estimatedGas;
    const gasCostEth = formatEther(gasCost);

    console.log(`   Gas Price: ${formatEther(gasPrice)} Gwei`);
    console.log(`   Estimated Gas: ${estimatedGas}`);
    console.log(`   Gas 费用: ${gasCostEth} ETH\n`);

    // 5. 执行转账
    console.log('💸 执行转账...');
    const tx = await wallet.sendTransaction({
      to: CONFIG.targetAddress,
      value: amountWei,
    });

    console.log(`✅ 交易已提交`);
    console.log(`   Transaction Hash: ${tx.hash}\n`);

    // 6. 等待确认
    console.log('⏳ 等待交易确认...');
    const receipt = await tx.wait(1);

    if (!receipt) {
      throw new Error('交易未被确认');
    }

    console.log(`✅ 交易已确认`);
    console.log(`   Block Number: ${receipt.blockNumber}`);
    console.log(`   Block Hash: ${receipt.blockHash}`);
    console.log(`   Gas Used: ${receipt.gasUsed}`);
    console.log(`   Status: ${receipt.status === 1 ? '成功' : '失败'}\n`);

    // 7. 验证余额
    console.log('🔍 验证目标账户...');
    const newBalance = await provider.getBalance(CONFIG.targetAddress);
    const newBalanceEth = formatEther(newBalance);

    console.log(`   目标账户: ${CONFIG.targetAddress}`);
    console.log(`   新余额: ${newBalanceEth} ETH\n`);

    // 8. 显示最终结果
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║                    转账成功！                              ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    console.log('📋 转账摘要:');
    console.log(`   From:   ${CONFIG.sourceAddress}`);
    console.log(`   To:     ${CONFIG.targetAddress}`);
    console.log(`   Amount: ${CONFIG.amount} ETH`);
    console.log(`   TxHash: ${tx.hash}`);
    console.log(`   Status: ✅ 成功\n`);

    // 显示区块浏览器链接
    console.log('🔗 区块浏览器:');
    console.log(`   https://testnet.ruleos.com/tx/${tx.hash}\n`);

  } catch (error) {
    console.error('\n❌ 转账失败!');
    console.error(`错误: ${(error as Error).message}\n`);
    process.exit(1);
  }
}

main();
