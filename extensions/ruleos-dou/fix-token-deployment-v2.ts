#!/usr/bin/env node
/**
 * 修复 Token 部署:精确替换接收地址
 */

import { Wallet, JsonRpcProvider, formatEther, formatUnits, Contract } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  factoryAddress: '0xd7b2c10E3fde298E0D6c9Fa70F7614128C29C8B6',
};

async function deployFixedToken() {
  console.log('部署修复后的 Token');

  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const wallet = new Wallet(walletData.privateKey, provider);

  console.log('\n钱包:', wallet.address);

  const balance = await provider.getBalance(wallet.address);
  console.log('余额:', formatEther(balance), 'ETH');

  // 读取原始部署字节码
  let bytecode = readFileSync('tx-data-Token-Deploy.txt', 'utf-8').trim();

  // 移除 0x 前缀
  if (bytecode.startsWith('0x') || bytecode.startsWith('0X')) {
    bytecode = bytecode.substring(2);
  }

  bytecode = bytecode.toLowerCase();

  // 字节码中的地址(从实际字节码中提取)
  const oldAddress = 'd70c8dbd49279dcf671be6f05bbbfa7352abb7c0';
  const newAddress = wallet.address.substring(2).toLowerCase();

  console.log('\n查找地址在字节码中的位置...');
  const index = bytecode.indexOf(oldAddress);

  if (index === -1) {
    console.log('❌ 未找到地址');
    return;
  }

  console.log('✅ 找到地址,位置:', index);

  // 提取周围的上下文
  const contextBefore = bytecode.substring(Math.max(0, index - 40), index);
  const contextAfter = bytecode.substring(index + oldAddress.length, index + oldAddress.length + 40);

  console.log('上下文:');
  console.log('  之前:', contextBefore);
  console.log('  地址:', oldAddress);
  console.log('  之后:', contextAfter);

  // 替换地址
  bytecode = bytecode.replace(oldAddress, newAddress);

  console.log('\n✅ 地址已替换');
  console.log('  新地址:', newAddress);

  console.log('\n部署修复后的 Token...');

  try {
    const tx = await wallet.sendTransaction({
      data: '0x' + bytecode,
      gasLimit: 3000000,
    });

    console.log('✅ 交易已发送:', tx.hash);
    console.log('   浏览器:', `https://testnet-scan.ruleos.com/tx/${tx.hash}`);

    console.log('\n等待确认...');
    const receipt = await tx.wait();

    if (receipt?.status === 1 && receipt.contractAddress) {
      console.log('\n✅ Token 部署成功!');
      console.log('   合约地址:', receipt.contractAddress);
      console.log('   Gas 消耗:', receipt.gasUsed.toString());

      return receipt.contractAddress;
    }
  } catch (error: any) {
    console.log('❌ 部署失败:', error.message);
  }

  return null;
}

async function verifyBalance(tokenAddress: string) {
  console.log('\n验证 Token 余额...');

  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);

  const token = new Contract(
    tokenAddress,
    ['function balanceOf(address) view returns (uint256)', 'function decimals() view returns (uint8)'],
    provider
  );

  const balance = await token.balanceOf(walletData.address);
  const decimals = await token.decimals();

  const humanBalance = formatUnits(balance, decimals);

  console.log('Token 地址:', tokenAddress);
  console.log('我的 Token 余额:', humanBalance);

  if (BigInt(balance) >= 600000000n * 10n ** BigInt(decimals)) {
    console.log('✅ 余额充足,可以创建 DOU!');
    return true;
  } else {
    console.log('❌ 余额不足 (需要 600,000,000)');
    return false;
  }
}

async function main() {
  const tokenAddress = await deployFixedToken();

  if (tokenAddress) {
    console.log('\n等待3秒...');
    await new Promise((resolve) => setTimeout(resolve, 3000));
    const sufficient = await verifyBalance(tokenAddress);

    if (sufficient) {
      console.log('\n✅ 准备就绪,可以继续创建 DOU!');
      console.log('Token 地址:', tokenAddress);
    }
  }
}

main().catch(console.error);
