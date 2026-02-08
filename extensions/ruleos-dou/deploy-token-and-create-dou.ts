#!/usr/bin/env node
/**
 * 完整流程：
 * 1. 部署真实的 ERC20 Token
 * 2. 使用该 Token 创建 DOU
 */

import { Wallet, JsonRpcProvider, formatEther } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  chainId: 801,
  walletFile: '.test-wallet.json',
  factoryAddress: '0xd7b2c10E3fde298E0D6c9Fa70F7614128C29C8B6',
};

async function deployRealToken(wallet: Wallet) {
  console.log('\n═'.repeat(80));
  console.log('步骤 1: 部署真实的 ERC20 Token');
  console.log('═'.repeat(80));

  // 读取真实的 Token 部署字节码
  const tokenBytecode = readFileSync('tx-data-Token-Deploy.txt', 'utf-8').trim();

  console.log('\nToken 字节码长度:', tokenBytecode.length);

  try {
    console.log('\n发送 Token 部署交易...');

    const tx = await wallet.sendTransaction({
      data: tokenBytecode,
      gasLimit: 3000000,
    });

    console.log('✅ 交易已发送!');
    console.log('   哈希:', tx.hash);

    console.log('\n等待确认...');

    const receipt = await tx.wait();

    if (receipt?.status === 1 && receipt.contractAddress) {
      console.log('\n✅ Token 部署成功!');
      console.log('   合约地址:', receipt.contractAddress);
      console.log('   Gas 消耗:', receipt.gasUsed.toString());
      console.log('   区块号:', receipt.blockNumber);

      return receipt.contractAddress;
    } else {
      console.log('\n❌ Token 部署失败');
      return null;
    }
  } catch (error: any) {
    console.log('\n❌ 部署失败:', error.message);
    return null;
  }
}

async function approveToken(wallet: Wallet, tokenAddress: string, spender: string, amount: string) {
  console.log('\nApprove Token...');

  const ERC20_ABI = [
    'function approve(address spender, uint256 amount) returns (bool)',
  ];

  const { Contract } = await import('ethers');
  const token = new Contract(tokenAddress, ERC20_ABI, wallet);

  const tx = await token.approve(spender, amount);
  console.log('✅ Approve 交易已发送:', tx.hash);

  const receipt = await tx.wait();
  console.log('✅ Approve 已确认');

  return receipt;
}

async function createDOUWithToken(wallet: Wallet, tokenAddress: string) {
  console.log('\n═'.repeat(80));
  console.log('步骤 2: Approve Token 给 Factory');
  console.log('═'.repeat(80));

  console.log('\nToken 地址:', tokenAddress);

  // Approve 大量 Token 给 Factory
  const approveAmount = '0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff'; // MAX

  try {
    await approveToken(wallet, tokenAddress, CONFIG.factoryAddress, approveAmount);
  } catch (error: any) {
    console.log('❌ Approve 失败:', error.message);
    return null;
  }

  console.log('\n═'.repeat(80));
  console.log('步骤 3: 使用 Token 创建 DOU');
  console.log('═'.repeat(80));

  // 读取模板 calldata
  const templateCalldata = readFileSync('tx-data-Create-FairLaunch.txt', 'utf-8').trim();

  // 替换 Token 地址
  const oldTokenAddr = '0x0ca915b644bcf1e9d5e946342ed77e78ccb50103';
  const oldAddrPadded = '000000000000000000000000' + oldTokenAddr.substring(2);
  const newAddrPadded = '000000000000000000000000' + tokenAddress.substring(2).toLowerCase();

  const newCalldata = templateCalldata.replace(oldAddrPadded, newAddrPadded);

  console.log('\n✅ Token 地址已替换到参数中');

  try {
    console.log('\n估算 Gas...');

    const provider = wallet.provider!;
    const estimatedGas = await provider.estimateGas({
      from: wallet.address,
      to: CONFIG.factoryAddress,
      data: newCalldata,
    });

    console.log('✅ Gas 估算:', estimatedGas.toString());

    console.log('\n发送交易创建 DOU...');

    const tx = await wallet.sendTransaction({
      to: CONFIG.factoryAddress,
      data: newCalldata,
      gasLimit: estimatedGas * 2n,
    });

    console.log('✅ 交易已发送!');
    console.log('   哈希:', tx.hash);
    console.log('   浏览器:', `https://testnet-scan.ruleos.com/tx/${tx.hash}`);

    console.log('\n等待确认...');

    const receipt = await tx.wait();

    if (receipt?.status === 1) {
      console.log('\n═'.repeat(80));
      console.log('🎉 DOU 创建成功!');
      console.log('═'.repeat(80));

      console.log('\n交易详情:');
      console.log('  哈希:', receipt.hash);
      console.log('  Gas 消耗:', receipt.gasUsed.toString());
      console.log('  区块号:', receipt.blockNumber);
      console.log('  事件数量:', receipt.logs.length);

      if (receipt.logs.length > 0) {
        console.log('\n事件日志:');
        receipt.logs.forEach((log, i) => {
          console.log(`  [${i+1}] ${log.address}`);
        });
      }

      console.log('\n✨ 完成!');
      console.log('请等待几分钟后访问 https://dou-testnet.ruleos.com 查看新 DOU');

      return receipt;
    } else {
      console.log('\n❌ 创建失败');
      return null;
    }
  } catch (error: any) {
    console.log('\n❌ 失败:', error.message);

    if (error.message.includes('pair exists')) {
      console.log('\n⚠️  这个 Token 已经创建过 DOU 了');
    }

    return null;
  }
}

async function main() {
  console.log('\n' + '═'.repeat(80));
  console.log('🚀 完整 DOU 创建流程');
  console.log('═'.repeat(80));

  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const wallet = new Wallet(walletData.privateKey, provider);

  console.log('\n钱包:', wallet.address);

  const balance = await provider.getBalance(wallet.address);
  console.log('余额:', formatEther(balance), 'ETH');

  // 部署 Token
  const tokenAddress = await deployRealToken(wallet);

  if (!tokenAddress) {
    console.log('\n❌ Token 部署失败，终止');
    return;
  }

  // 使用 Token 创建 DOU
  await createDOUWithToken(wallet, tokenAddress);
}

main().catch(console.error);
