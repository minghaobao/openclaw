#!/usr/bin/env node
/**
 * 最终方案:通过智能合约创建 DOU
 *
 * API 方法需要浏览器会话认证,无法通过编程直接调用
 * 使用智能合约方法已验证成功:
 * 1. 部署 Token 合约(修改接收地址为自己的钱包)
 * 2. Approve Token 给 Factory
 * 3. 调用 Factory 创建 DOU
 */

import { Wallet, JsonRpcProvider, Contract, formatEther, formatUnits, parseEther } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  factoryAddress: '0xd7b2c10E3fde298E0D6c9Fa70F7614128C29C8B6',
  // 如果用户指定了接收地址,使用支付方式
  manualReceiveAddress: process.env.RECEIVE_ADDRESS || null,
};

async function paymentMethod(wallet: Wallet, receiveAddress: string) {
  console.log('\n使用支付方式创建 DOU');
  console.log('接收地址:', receiveAddress);
  console.log('支付金额: 0.01 ETH');

  const tx = await wallet.sendTransaction({
    to: receiveAddress,
    value: parseEther('0.01'),
  });

  console.log('✅ 支付交易已发送:', tx.hash);
  console.log('   浏览器:', `https://testnet-scan.ruleos.com/tx/${tx.hash}`);

  await tx.wait();
  console.log('✅ 交易已确认');

  console.log('\n等待后台处理 DOU 创建...');
  console.log('请在几分钟后访问 https://dou-testnet.ruleos.com 查看结果');
}

async function contractMethod(wallet: Wallet) {
  console.log('\n使用智能合约方式创建 DOU');

  // 步骤 1: 部署 Token
  console.log('\n步骤 1: 部署 Token 合约');
  let bytecode = readFileSync('tx-data-Token-Deploy.txt', 'utf-8').trim();

  if (bytecode.startsWith('0x')) {
    bytecode = bytecode.substring(2);
  }

  bytecode = bytecode.toLowerCase();

  // 替换接收地址
  const oldAddress = 'd70c8dbd49279dcf671be6f05bbbfa7352abb7c0';
  const newAddress = wallet.address.substring(2).toLowerCase();

  console.log('替换 Token 初始接收地址...');
  bytecode = bytecode.replace(oldAddress, newAddress);

  console.log('部署 Token...');

  const deployTx = await wallet.sendTransaction({
    data: '0x' + bytecode,
    gasLimit: 3000000,
  });

  console.log('✅ Token 部署交易:', deployTx.hash);

  const deployReceipt = await deployTx.wait();

  if (!deployReceipt?.contractAddress) {
    throw new Error('Token 部署失败');
  }

  const tokenAddress = deployReceipt.contractAddress;
  console.log('✅ Token 已部署:', tokenAddress);

  // 等待链同步
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // 验证余额
  const token = new Contract(
    tokenAddress,
    ['function balanceOf(address) view returns (uint256)', 'function decimals() view returns (uint8)'],
    wallet
  );

  const balance = await token.balanceOf(wallet.address);
  const decimals = await token.decimals();

  console.log('我的 Token 余额:', formatUnits(balance, decimals));

  // 步骤 2: Approve
  console.log('\n步骤 2: Approve Token 给 Factory');

  const tokenWithSigner = new Contract(
    tokenAddress,
    ['function approve(address spender, uint256 amount) returns (bool)'],
    wallet
  );

  const maxAmount = '0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff';

  const approveTx = await tokenWithSigner.approve(CONFIG.factoryAddress, maxAmount);
  console.log('✅ Approve 交易:', approveTx.hash);

  await approveTx.wait();
  console.log('✅ Approve 已确认');

  // 步骤 3: 创建 DOU
  console.log('\n步骤 3: 创建 DOU');

  const templateCalldata = readFileSync('tx-data-Create-FairLaunch.txt', 'utf-8').trim();

  // 替换 Token 地址
  const oldTokenAddr = '0x0ca915b644bcf1e9d5e946342ed77e78ccb50103';
  const oldAddrPadded = '000000000000000000000000' + oldTokenAddr.substring(2);
  const newAddrPadded = '000000000000000000000000' + tokenAddress.substring(2).toLowerCase();

  console.log('替换参数中的 Token 地址...');
  const newCalldata = templateCalldata.replace(oldAddrPadded, newAddrPadded);

  if (newCalldata === templateCalldata) {
    throw new Error('Token 地址替换失败');
  }

  console.log('估算 Gas...');
  const provider = wallet.provider!;
  const estimatedGas = await provider.estimateGas({
    from: wallet.address,
    to: CONFIG.factoryAddress,
    data: newCalldata,
  });

  console.log('✅ Gas 估算:', estimatedGas.toString());

  console.log('发送 DOU 创建交易...');

  const createTx = await wallet.sendTransaction({
    to: CONFIG.factoryAddress,
    data: newCalldata,
    gasLimit: estimatedGas * 2n,
  });

  console.log('✅ DOU 创建交易:', createTx.hash);
  console.log('   浏览器:', `https://testnet-scan.ruleos.com/tx/${createTx.hash}`);

  const createReceipt = await createTx.wait();

  if (createReceipt?.status === 1) {
    console.log('\n✅ DOU 创建成功!');
    console.log('   Gas 消耗:', createReceipt.gasUsed.toString());
    console.log('   区块号:', createReceipt.blockNumber);

    return {
      tokenAddress,
      createTxHash: createTx.hash,
    };
  }

  throw new Error('DOU 创建失败');
}

async function main() {
  console.log('═'.repeat(80));
  console.log('DOU 创建程序');
  console.log('═'.repeat(80));

  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const wallet = new Wallet(walletData.privateKey, provider);

  console.log('\n钱包:', wallet.address);

  const balance = await provider.getBalance(wallet.address);
  console.log('ETH 余额:', formatEther(balance));

  if (CONFIG.manualReceiveAddress) {
    // 如果提供了接收地址,使用支付方式
    await paymentMethod(wallet, CONFIG.manualReceiveAddress);
  } else {
    // 否则使用智能合约方式
    const result = await contractMethod(wallet);

    console.log('\n═'.repeat(80));
    console.log('创建完成');
    console.log('═'.repeat(80));

    console.log('\nToken 地址:', result.tokenAddress);
    console.log('创建交易:', result.createTxHash);
    console.log('浏览器:', `https://testnet-scan.ruleos.com/tx/${result.createTxHash}`);
    console.log('\n等待几分钟后访问 https://dou-testnet.ruleos.com 查看新 DOU');
  }
}

main().catch((error) => {
  console.error('\n❌ 错误:', error.message);
  process.exit(1);
});
