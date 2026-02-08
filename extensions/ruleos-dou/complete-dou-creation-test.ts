#!/usr/bin/env node
/**
 * 完整的 DOU 创建测试流程
 *
 * 步骤:
 * 1. 部署 ERC20 Token(修改接收地址为我们的钱包)
 * 2. Approve Token 给 Factory
 * 3. 调用 Factory 创建 DOU
 * 4. 验证结果
 */

import { Wallet, JsonRpcProvider, Contract, formatEther, formatUnits } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  factoryAddress: '0xd7b2c10E3fde298E0D6c9Fa70F7614128C29C8B6',
};

async function step1DeployToken(wallet: Wallet) {
  console.log('\n' + '═'.repeat(80));
  console.log('步骤 1: 部署 ERC20 Token');
  console.log('═'.repeat(80));

  // 读取原始部署字节码
  let bytecode = readFileSync('tx-data-Token-Deploy.txt', 'utf-8').trim();

  // 移除 0x 前缀
  if (bytecode.startsWith('0x') || bytecode.startsWith('0X')) {
    bytecode = bytecode.substring(2);
  }

  bytecode = bytecode.toLowerCase();

  // 替换接收地址
  const oldAddress = 'd70c8dbd49279dcf671be6f05bbbfa7352abb7c0';
  const newAddress = wallet.address.substring(2).toLowerCase();

  console.log('\n替换初始接收地址:');
  console.log('  原地址:', '0x' + oldAddress);
  console.log('  新地址:', wallet.address);

  bytecode = bytecode.replace(oldAddress, newAddress);

  console.log('\n部署 Token...');

  const tx = await wallet.sendTransaction({
    data: '0x' + bytecode,
    gasLimit: 3000000,
  });

  console.log('✅ 交易已发送:', tx.hash);

  const receipt = await tx.wait();

  if (receipt?.status === 1 && receipt.contractAddress) {
    console.log('✅ Token 部署成功!');
    console.log('   合约地址:', receipt.contractAddress);
    console.log('   Gas 消耗:', receipt.gasUsed.toString());

    // 等待几秒让链同步
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // 验证余额
    const token = new Contract(
      receipt.contractAddress,
      ['function balanceOf(address) view returns (uint256)', 'function decimals() view returns (uint8)'],
      wallet.provider!
    );

    const balance = await token.balanceOf(wallet.address);
    const decimals = await token.decimals();

    console.log('   我的余额:', formatUnits(balance, decimals), 'Tokens');

    return receipt.contractAddress;
  }

  throw new Error('Token 部署失败');
}

async function step2ApproveToken(wallet: Wallet, tokenAddress: string) {
  console.log('\n' + '═'.repeat(80));
  console.log('步骤 2: Approve Token 给 Factory');
  console.log('═'.repeat(80));

  console.log('\nToken:', tokenAddress);
  console.log('Spender:', CONFIG.factoryAddress);

  const token = new Contract(tokenAddress, ['function approve(address spender, uint256 amount) returns (bool)'], wallet);

  const maxAmount = '0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff';

  const tx = await token.approve(CONFIG.factoryAddress, maxAmount);
  console.log('\n✅ Approve 交易已发送:', tx.hash);

  await tx.wait();
  console.log('✅ Approve 已确认');
}

async function step3CreateDOU(wallet: Wallet, tokenAddress: string) {
  console.log('\n' + '═'.repeat(80));
  console.log('步骤 3: 创建 DOU');
  console.log('═'.repeat(80));

  // 读取模板 calldata
  const templateCalldata = readFileSync('tx-data-Create-FairLaunch.txt', 'utf-8').trim();

  // 替换 Token 地址
  const oldTokenAddr = '0x0ca915b644bcf1e9d5e946342ed77e78ccb50103';
  const oldAddrPadded = '000000000000000000000000' + oldTokenAddr.substring(2);
  const newAddrPadded = '000000000000000000000000' + tokenAddress.substring(2).toLowerCase();

  console.log('\n替换模板中的 Token 地址:');
  console.log('  模板 Token:', oldTokenAddr);
  console.log('  新 Token:', tokenAddress);

  const newCalldata = templateCalldata.replace(oldAddrPadded, newAddrPadded);

  if (newCalldata === templateCalldata) {
    throw new Error('Token 地址替换失败');
  }

  console.log('✅ 替换成功');

  console.log('\n估算 Gas...');
  const provider = wallet.provider!;
  const estimatedGas = await provider.estimateGas({
    from: wallet.address,
    to: CONFIG.factoryAddress,
    data: newCalldata,
  });

  console.log('✅ Gas 估算:', estimatedGas.toString());

  console.log('\n发送创建交易...');

  const tx = await wallet.sendTransaction({
    to: CONFIG.factoryAddress,
    data: newCalldata,
    gasLimit: estimatedGas * 2n,
  });

  console.log('✅ 交易已发送:', tx.hash);
  console.log('   浏览器:', `https://testnet-scan.ruleos.com/tx/${tx.hash}`);

  console.log('\n等待确认...');
  const receipt = await tx.wait();

  if (receipt?.status === 1) {
    console.log('\n✅ DOU 创建成功!');
    console.log('   Gas 消耗:', receipt.gasUsed.toString());
    console.log('   区块号:', receipt.blockNumber);
    console.log('   事件数量:', receipt.logs.length);

    return receipt;
  }

  throw new Error('DOU 创建失败');
}

async function main() {
  console.log('\n' + '═'.repeat(80));
  console.log('🚀 完整 DOU 创建测试');
  console.log('═'.repeat(80));

  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const wallet = new Wallet(walletData.privateKey, provider);

  console.log('\n测试钱包:', wallet.address);

  const balance = await provider.getBalance(wallet.address);
  console.log('ETH 余额:', formatEther(balance));

  try {
    // 步骤 1: 部署 Token
    const tokenAddress = await step1DeployToken(wallet);

    // 步骤 2: Approve
    await step2ApproveToken(wallet, tokenAddress);

    // 步骤 3: 创建 DOU
    const receipt = await step3CreateDOU(wallet, tokenAddress);

    console.log('\n' + '═'.repeat(80));
    console.log('🎉 测试完成!');
    console.log('═'.repeat(80));

    console.log('\n结果摘要:');
    console.log('  Token 地址:', tokenAddress);
    console.log('  创建交易:', receipt.hash);
    console.log('  区块浏览器:', `https://testnet-scan.ruleos.com/tx/${receipt.hash}`);
    console.log('\n等待几分钟后查看 DOU:');
    console.log('  https://dou-testnet.ruleos.com');
  } catch (error: any) {
    console.log('\n❌ 测试失败:', error.message);
    throw error;
  }
}

main().catch(console.error);
