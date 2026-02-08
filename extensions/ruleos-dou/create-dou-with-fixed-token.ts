#!/usr/bin/env node
/**
 * 使用修复后的 Token 创建 DOU
 */

import { Wallet, JsonRpcProvider, Contract, formatEther } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  factoryAddress: '0xd7b2c10E3fde298E0D6c9Fa70F7614128C29C8B6',
  // 新部署的 Token
  tokenAddress: '0x188D30bc7dd0af1D222f9341fd7247aFF3D4d706',
};

async function approveToken(wallet: Wallet, tokenAddress: string, spender: string) {
  console.log('\nApprove Token 给 Factory...');

  const ERC20_ABI = ['function approve(address spender, uint256 amount) returns (bool)'];

  const token = new Contract(tokenAddress, ERC20_ABI, wallet);

  // Approve MAX
  const maxAmount = '0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff';

  const tx = await token.approve(spender, maxAmount);
  console.log('✅ Approve 交易已发送:', tx.hash);

  const receipt = await tx.wait();
  console.log('✅ Approve 已确认');

  return receipt;
}

async function createDOU(wallet: Wallet, tokenAddress: string) {
  console.log('\n═'.repeat(80));
  console.log('创建 DOU');
  console.log('═'.repeat(80));

  // 读取模板 calldata
  const templateCalldata = readFileSync('tx-data-Create-FairLaunch.txt', 'utf-8').trim();

  // 原模板中的 Token 地址
  const oldTokenAddr = '0x0ca915b644bcf1e9d5e946342ed77e78ccb50103';
  const oldAddrPadded = '000000000000000000000000' + oldTokenAddr.substring(2);
  const newAddrPadded = '000000000000000000000000' + tokenAddress.substring(2).toLowerCase();

  console.log('\n替换 Token 地址:');
  console.log('  旧地址:', oldTokenAddr);
  console.log('  新地址:', tokenAddress);

  const newCalldata = templateCalldata.replace(oldAddrPadded, newAddrPadded);

  if (newCalldata === templateCalldata) {
    console.log('❌ Token 地址替换失败!');
    return null;
  }

  console.log('✅ Token 地址已替换');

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
          console.log(`  [${i + 1}] ${log.address}`);
        });
      }

      console.log('\n✨ 完成!');
      console.log('Token 地址:', tokenAddress);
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
    } else if (error.message.includes('insufficient')) {
      console.log('\n⚠️  余额不足或授权不足');
    }

    return null;
  }
}

async function main() {
  console.log('\n' + '═'.repeat(80));
  console.log('🚀 创建 DOU');
  console.log('═'.repeat(80));

  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const wallet = new Wallet(walletData.privateKey, provider);

  console.log('\n钱包:', wallet.address);

  const balance = await provider.getBalance(wallet.address);
  console.log('ETH 余额:', formatEther(balance), 'ETH');

  console.log('\nToken 地址:', CONFIG.tokenAddress);

  // Approve Token
  await approveToken(wallet, CONFIG.tokenAddress, CONFIG.factoryAddress);

  // 创建 DOU
  await createDOU(wallet, CONFIG.tokenAddress);
}

main().catch(console.error);
